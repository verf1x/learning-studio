"""Read-only vault inventory. Use Obsidian's index for vault-specific link resolution."""
import argparse
from collections import Counter, defaultdict
from datetime import date
from hashlib import sha256
from pathlib import Path
import json
import os
import re
import subprocess
from urllib.parse import unquote

import yaml

ROOT = Path(__file__).resolve().parents[4]
TEMPLATES = "99 System/Templates/"
LEGACY = "01 Projects/DevOps/01 Courses/Катим в прод/"
# Return findings, not page contents. No user text is executed as code.
INDEX = r"""
(()=>{
 const m=app.metadataCache, rows=[], missing=[];
 const norm=s=>s.trim().replace(/\s+/g," ").toLowerCase();
 for(const f of app.vault.getMarkdownFiles()){
   const c=m.getFileCache(f);
   if(!c){missing.push(f.path); continue}
   const unresolved=m.unresolvedLinks[f.path]||{};
   for(const name of Object.keys(unresolved)) rows.push(["unresolved",f.path,name]);
   for(const x of [...(c.links||[]),...(c.embeds||[])]){
     const i=x.link.indexOf("#"); if(i<0)continue;
     const name=x.link.slice(0,i), h=x.link.slice(i+1);
     if(!h || h.startsWith("^") || h.includes("#"))continue;
     const dst=name ? m.getFirstLinkpathDest(name,f.path) : f;
     if(!dst || dst.extension!=="md")continue;
     const target=m.getFileCache(dst);
     if(target && !(target.headings||[]).some(a=>norm(a.heading)===norm(h)))
       rows.push(["heading",f.path,x.link]);
   }
 }
 return JSON.stringify([app.vault.adapter.basePath,rows,missing])
})()
""".strip().replace("\n", " ")


def live_index(root):
    cmd = "obsidian.com" if os.name == "nt" else "obsidian"
    proc = subprocess.run([cmd, f"vault={root.name}", "eval", "code=" + INDEX],
                          capture_output=True, timeout=30, encoding="utf-8", check=True)
    path, rows, missing = json.loads(proc.stdout.strip().removeprefix("=> "))
    if Path(path).resolve() != root:
        raise ValueError("Obsidian открыл другое хранилище")
    return rows + [["unindexed", p, ""] for p in missing]


def files(root):
    for folder, dirs, names in os.walk(root):
        base = Path(folder)
        dirs[:] = [d for d in dirs if not d.startswith(".") and
                   not (base/d).is_symlink() and not (base/d).is_junction()]
        for name in sorted(names):
            p = base/name
            if (not name.startswith(".") and not p.is_symlink() and
                    p.suffix.lower() in {".md", ".base", ".html", ".css"}):
                yield p


def properties(text, is_base):
    if is_base:
        raw = text
    else:
        lines = text.splitlines()
        if not lines or lines[0].rstrip() != "---":
            return {}
        end = next((i for i in range(1,len(lines)) if lines[i].rstrip()=="---"), None)
        if end is None:
            raise ValueError("Нет закрывающей строки ---")
        raw = "\n".join(lines[1:end])
    data = yaml.safe_load(raw)
    if data is None and not is_base:
        return {}
    if not isinstance(data, dict):
        raise ValueError("Ожидался набор свойств")
    if is_base and not isinstance(data.get("views"), list):
        raise ValueError("Нет списка views")
    return data


def check_studio(path, data, area, add):
    kind = data.get("type")
    legacy = path.startswith(LEGACY) and data.get("course") == "devops"
    if kind not in ("skill", "assessment", "lesson", "lab", "exercise", "project", "session"):
        return
    if not legacy and data.get("area") != area:
        add("area",path,"Ожидалось area: "+area)
    if not legacy and not isinstance(data.get("topics"),list):
        add("topics",path,"Проверь список topics")
    if kind == "lesson":
        if data.get("progress") not in ("todo","in-progress","done"):
            add("progress",path,"Проверь progress")
        if data.get("origin") == "course" and not legacy and not isinstance(data.get("lesson_id"),str):
            add("lesson_id",path,"У нового урока номер должен быть строкой")
    elif kind == "skill":
        level=data.get("mastery")
        if level is not None and (type(level) is not int or not 0<=level<=6):
            add("mastery",path,"Ожидался уровень 0–6 или пустое поле")
        evidence=data.get("evidence")
        if not isinstance(evidence,list) or (level not in (0,None) and not evidence):
            add("evidence",path,"Проверь список доказательств")
        last, due=data.get("last_review"), data.get("next_review")
        try:
            if last: last=date.fromisoformat(str(last))
            if due: due=date.fromisoformat(str(due))
            if due and (not last or due<last):
                add("review",path,"Сверь сроки с протоколом")
            if level not in (None,0) and not last:
                add("review",path,"Уровень без даты проверки")
        except ValueError:
            add("review",path,"Проверь формат даты YYYY-MM-DD")
    elif kind == "assessment":
        for key in ("skill","date","work"):
            if not data.get(key): add("assessment",path,"Нет "+key)
    else:
        for key in ("hints","attempts"):
            n=data.get(key)
            if n is not None and (type(n) is not int or n<0):
                add("attempt",path,"Проверь "+key)
        if data.get("independent") is True and data.get("hints"):
            add("attempt",path,"Сверь самостоятельность и подсказки")


def audit(root, scope, live=True):
    root=root.resolve()
    target=(root/scope).resolve()
    if not target.is_relative_to(root) or not target.exists() or any(
            x.startswith(".") for x in target.relative_to(root).parts):
        raise ValueError("Укажи существующую заметку или папку внутри хранилища")
    prefix=target.relative_to(root).as_posix()
    def selected(p):
        return prefix=="." or p==prefix or p.startswith(prefix+"/")
    findings=set()
    def add(code,p,detail):
        if selected(p): findings.add((code,p,detail))
    counts=Counter()
    hashes=defaultdict(list)
    metadata={}
    inbox=[]
    for f in files(root):
        p=f.relative_to(root).as_posix()
        if p.startswith(TEMPLATES): continue
        if not selected(p) and not (f.name=="Progress.md" and p.startswith("01 Projects/")):
            continue
        ext=f.suffix.lower()
        if selected(p):
            counts[ext]+=1
            if p.startswith("00 Inbox/"): inbox.append(p)
        try:
            text=f.read_text(encoding="utf-8-sig")
        except (OSError, UnicodeError):
            add("unreadable",p,"Не удалось прочитать в UTF-8")
            continue
        if ext in (".html",".css"):
            refs=re.findall(r"""(?:\b(?:href|src)\s*=\s*["']|url\(\s*["']?)([^"')\s>]+)""",text,re.I)
            for ref in refs:
                name=unquote(re.split("[?#]",ref)[0])
                if not name or name.startswith(("/","\\")) or ":" in name: continue
                dest=Path(os.path.abspath(f.parent/name))
                if dest.is_relative_to(root) and not dest.exists(): add("asset",p,name)
            continue
        if ext==".md" and selected(p) and len(text.strip())>=120:
            hashes[sha256(text.strip().encode()).digest()].append(p)
        try:
            metadata[p]=properties(text,ext==".base")
        except yaml.YAMLError as exc:
            mark=getattr(exc,"problem_mark",None)
            add("yaml",p,"Проверь YAML"+(f", строка {mark.line+(1 if ext=='.base' else 2)}" if mark else ""))
        except (ValueError,RecursionError) as exc:
            add("yaml",p,str(exc)[:100])
    for group in hashes.values():
        for other in sorted(group)[1:]: add("same_text",other, min(group))
    areas={p.rsplit("/",1)[0]:d["area"] for p,d in metadata.items()
           if re.fullmatch("01 Projects/[^/]+/Progress.md",p) and isinstance(d.get("area"),str)}
    for p,d in metadata.items():
        project="/".join(p.split("/")[:2])
        if project in areas and selected(p) and not d.get("draft"):
            check_studio(p,d,areas[project],add)
    state="выключен"
    if live:
        try:
            for finding in live_index(root):
                if not finding[1].startswith(TEMPLATES): add(*finding)
            state=f"Obsidian {root.name}"
        except (OSError,subprocess.SubprocessError,ValueError) as exc:
            state="ссылки не проверены ("+type(exc).__name__+")"
    return dict(scope=prefix,files=dict(counts),index=state,inbox=sorted(inbox),
                counts=dict(Counter(x[0] for x in sorted(findings))),findings=sorted(findings))


if __name__=="__main__":
    parser=argparse.ArgumentParser(description="Аудит хранилища без записи")
    parser.add_argument("scope",nargs="?",default=".")
    parser.add_argument("--files-only",action="store_true")
    parser.add_argument("--limit",type=int,default=5,help="Примеров на категорию")
    args=parser.parse_args()
    try: result=audit(ROOT,args.scope,not args.files_only)
    except ValueError as exc: parser.error(str(exc))
    shown=Counter()
    examples=[]
    for row in result.pop("findings"):
        if shown[row[0]]<args.limit:
            examples.append(row)
            shown[row[0]]+=1
    result["inbox_total"]=len(result["inbox"])
    result["inbox"]=result["inbox"][:max(args.limit,0)]
    print(json.dumps({**result,"examples":examples},ensure_ascii=False,indent=2))
