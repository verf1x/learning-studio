# DevOps, Ops и SRE

## Первый случай

Сервис работает на сервере, но клиент не получает ответ. Как определить, куда клиент отправит пакет? Открой [[01 Projects/DevOps/05 Studio/packet-route.html|тренажёр маршрутизации]], предскажи следующий переход и проверь прогноз.

Освой общий фундамент. Выбери роль и проверь навыки на практике.

## С чего начать

- **Ops Engineer** — эксплуатация серверов, сетей и кластеров.
- **DevOps Engineer** — автоматизация доставки приложений в production.
- **SRE** — надёжность production и автоматизация ручной работы.

## Общий фундамент

Семь тем для всех ролей. В каждой есть теория, рабочие задачи, вопросы и мини-задание.

### 01. Git

#### База

- repository: local / remote
- working tree · staging · commit
- clone · status · diff
- add · commit · log
- branch · switch · merge
- fetch · pull · push
- .gitignore · простые conflicts

#### Углубление

- rebase / interactive rebase
- cherry-pick · stash
- revert · reset · restore
- reflog и восстановление
- squash · tags · hooks

#### В работе

- status и diff перед commit
- fetch/pull по workflow команды
- add · commit · push
- switch и log/show
- разрешение conflicts
- rebase/cherry-pick/stash
- revert для shared branch

#### На собеседовании

1. fetch и pull?
2. working tree, index, repository?
3. merge или rebase?
4. reset, revert, restore?
5. отменить опубликованный commit?
6. разрешить merge conflict?
7. cherry-pick и reflog?

#### Самопроверка

- [ ] Сделай PR, разреши конфликт и отмени опубликованное изменение через revert.

### 02. Linux + сети

#### База

- filesystem и базовые команды
- grep · find · sed · awk · pipes
- users/groups · chmod/chown
- processes/signals · ps/top
- systemd · journalctl · packages
- SSH · mount · df/du
- IP/CIDR · TCP/UDP · ports
- DNS · routing · NAT
- HTTP/HTTPS · TLS
- ip · ss · curl · dig

#### Углубление

- boot · kernel/user space
- CPU/RAM/swap/load average
- I/O · inodes · links
- LVM/filesystems
- cgroups/namespaces
- SELinux/AppArmor
- nftables/iptables
- tcpdump · MTU · L4/L7
- performance troubleshooting

#### В работе

- SSH и конфигурации
- systemctl/journalctl
- процессы и ресурсы
- disk space/inodes
- permissions и packages
- ip/route/ports
- DNS и TLS диагностика
- curl/tcpdump
- поиск причины CPU/RAM/I/O

#### На собеседовании

1. права 644 и 755?
2. SIGTERM и SIGKILL?
3. что такое load average?
4. df и du не совпадают - почему?
5. что такое inode?
6. failed systemd service - план?
7. IP работает, домен нет - план?

#### Самопроверка

- [ ] Почини сервис, который отвечает по IP, но недоступен по имени. Запиши ход проверки.

### 03. Bash + Python

#### База

- variables/environment/quoting
- exit codes · && · ||
- pipes/redirection
- if · loops · functions
- arguments: $1 · $@ · $?
- grep/sed/awk/jq
- Python: venv/pip/requirements
- files · JSON · HTTP

#### Углубление

- set -euo pipefail · trap
- ShellCheck
- argparse · logging
- exceptions/retries
- subprocess · APIs
- YAML/JSON processing
- tests и safe automation

#### В работе

- читать и править scripts
- ставить dependencies
- batch operations
- парсить logs/JSON
- вызывать API
- склеивать инструменты
- проверять AI-generated код

#### На собеседовании

1. что хранится в $?
2. single и double quotes?
3. зачем pipefail?
4. как обработать arguments?
5. как распарсить большой log?
6. зачем venv?
7. как сделать script повторяемым?

#### Самопроверка

- [ ] Напиши скрипт проверки HTTP с таймаутом, логами и осмысленным кодом возврата.

### 04. Docker

#### База

- image · container · VM
- Engine/daemon/CLI/registry
- pull · build · run · ps
- logs · exec · inspect
- Dockerfile instructions
- CMD · ENTRYPOINT
- ports · volumes · bind mounts
- networks · Docker Compose

#### Углубление

- layers/build cache
- .dockerignore
- multi-stage · BuildKit
- healthcheck/restart policy
- CPU/RAM limits
- namespaces/cgroups
- non-root/read-only
- image security/logging

#### В работе

- build · tag · push/pull
- менять Dockerfile
- ps/logs/exec/inspect
- exit code/restart причины
- ports/networks
- volumes/Compose
- оптимизация image
- диагностика запуска

#### На собеседовании

1. image/container/VM?
2. что делает docker run?
3. CMD и ENTRYPOINT?
4. layers и cache?
5. volume или bind mount?
6. container сразу завершился?
7. multi-stage и non-root?

#### Самопроверка

- [ ] Запусти приложение и БД в Compose. Пересоздай контейнер и проверь, что данные на месте.

### 05. Kubernetes + Helm

#### База

- control plane/worker
- API/scheduler/controllers/etcd
- kubelet/runtime/kube-proxy
- Pod/Deployment/ReplicaSet
- StatefulSet/DaemonSet
- Namespace/labels/selectors
- Service/Ingress
- ConfigMap/Secret
- requests/limits/probes
- PV/PVC/StorageClass
- kubectl · Helm chart/values/release

#### Углубление

- CNI/CSI/CRI · CoreDNS
- NetworkPolicy · RBAC
- affinity · taints/tolerations
- HPA · PDB
- Gateway API · CRD/Operators
- etcd backup/restore
- cluster upgrades/HA
- Helm templates/dependencies

#### В работе

- contexts/namespaces
- get/describe/logs/exec
- events/top
- apply/diff
- rollout status/restart/undo
- requests/limits/probes
- Service/endpoints/DNS
- helm upgrade/rollback
- Pending/CrashLoop/OOM

#### На собеседовании

1. как Pod выбирает node?
2. виды workload?
3. Service types и selectors?
4. liveness/readiness/startup?
5. requests/limits и OOM?
6. ConfigMap и Secret?
7. Pending/CrashLoop/ImagePull?

#### Самопроверка

- [ ] Разверни сервис через Helm, сломай readiness probe и проверь, что откат вернул трафик.

### 06. Observability

#### База

- metrics/logs/alerts
- Prometheus scrape/exporters
- Grafana dashboards
- Alertmanager
- Loki и labels
- CPU/RAM/disk/network
- latency/traffic/errors/saturation
- базовый PromQL

#### Углубление

- rate/increase · histograms
- percentiles/recording rules
- cardinality
- retention/remote write
- SLO и burn-rate alerts
- tracing/OpenTelemetry - optional

#### В работе

- dashboards и PromQL
- разбор alerts
- exporters
- полезные panels
- silence/routing
- поиск logs
- labels/cardinality

#### На собеседовании

1. monitoring и observability?
2. counter/gauge/histogram?
3. как Prometheus получает data?
4. rate и increase?
5. почему cardinality опасна?
6. каким должен быть alert?
7. как искать рост latency?

#### Самопроверка

- [ ] Собери дашборд ошибок и задержки. Вызови тестовый сбой и проверь доставку алерта.

### 07. Данные и безопасность

#### База

- SQL и connections
- users/roles/permissions
- transactions/locks/indexes
- backup/restore/replication
- Redis и queues - обзорно
- least privilege · SSH keys
- TLS · firewall · IAM/RBAC
- secrets не в Git
- patching/image scanning

#### Углубление

- query plans/replication lag
- HA/failover/RPO/RTO
- Vault/KMS/rotation
- OIDC/workload identity
- policy as code
- SBOM/signing
- audit logs

#### В работе

- connectivity/permissions
- capacity/connections/locks
- backup jobs/test restore
- выдавать и отзывать доступ
- rotate secrets/certs
- patch и scan
- проверять RBAC/audit logs

#### На собеседовании

1. зачем index?
2. почему закончились connections?
3. backup без restore - backup?
4. RPO и RTO?
5. где хранить secrets?
6. что такое least privilege?
7. что делать при утечке secret?

#### Самопроверка

- [ ] Восстанови БД в отдельную среду и проверь доступ приложения с минимальными правами.

### Можно переходить к роли

Проверь себя на небольшом сервисе. Подготовь четыре вещи, которые сможешь показать другому человеку.

- [ ] Репозиторий с понятным README и историей изменений.
- [ ] Воспроизводимый запуск в контейнере и проверка доступности.
- [ ] Дашборд или логи, по которым можно найти причину сбоя.
- [ ] Инструкция восстановления и проверка результата.

## Ops Engineer

Грейды показывают самостоятельность и масштаб задач. Ожидания команд могут различаться.

Эксплуатация серверов, сетей и кластеров · Linux · Ansible · Kubernetes Admin · восстановление

### Навыки по грейдам

#### Junior

**Типовые операции по инструкции**

**Что знать**

- Linux, systemd, журналы, права и SSH.
- Основы TCP/IP, DNS, TLS и дисков.
- Inventory, playbook и базовый kubectl.

**Что уметь**

Диагностирует сервис, выполняет типовые операции по runbook и передаёт инцидент с логами и гипотезой.

**Как проверить**

В учебной VM восстанови упавший сервис. Покажи причину, проверку и план отката.

#### Middle

**Самостоятельная эксплуатация сервиса**

**Что знать**

- Роли Ansible и идемпотентность.
- Сети, хранилища, RPO/RTO и backup/restore.
- Обновления и обслуживание узлов K8s.

**Что уметь**

Самостоятельно ведёт изменения и инциденты в своей зоне. Проверяет восстановление и планирует обновления с откатом.

**Как проверить**

Обнови узел по runbook и проведи восстановление из бэкапа. Зафиксируй фактические RPO/RTO.

#### Senior

**Надёжность инфраструктуры нескольких сервисов**

**Что знать**

- HA, домены отказа и планирование ёмкости.
- DR, зависимость от сети и хранилищ.
- Риск миграций и жизненный цикл кластеров.

**Что уметь**

Проектирует эксплуатацию, ведёт сложные отказы и миграции, договаривается со смежными командами о стандартах.

**Как проверить**

Спланируй и проведи учение с потерей домена отказа. Покажи результаты, компромиссы и план улучшений.

### 1. Ansible

#### База

- agentless + SSH
- inventory/groups
- play/task/module
- variables/facts
- templates/handlers
- become/Vault

#### Углубление

- roles/collections
- variable precedence
- dynamic inventory
- tags/block/rescue
- serial/strategies
- check/lint/AWX

#### В работе

- inventories
- playbooks/roles
- templates
- --limit/tags
- check/diff
- Vault/-vvv

#### На собеседовании

1. agentless?
2. inventory types?
3. idempotency?
4. playbook vs role?
5. handlers?
6. variables?
7. safe prod run?

### 2. Infra Ops

#### База

- servers/VM/hypervisor
- CPU/RAM/network
- systemd/patching
- LVM/RAID/NFS
- backup/snapshot
- RPO/RTO

#### Углубление

- KVM/VMware/HA
- capacity/tuning
- bridges/VLAN
- immutable backup
- restore testing
- failure domains

#### В работе

- provision/patch
- service incidents
- capacity
- extend FS/LVM
- verify backups
- test restore

#### На собеседовании

1. VM vs container?
2. CPU steal?
3. patch без outage?
4. LVM зачем?
5. RAID не backup?
6. RPO/RTO?
7. I/O растёт - план?

### 3. Kubernetes Admin

#### База

- nodes/control plane
- kubeadm lifecycle
- certificates/etcd
- CNI/CSI/CRI
- CoreDNS
- node maintenance

#### Углубление

- HA control plane
- upgrade strategy
- etcd recovery
- certificate rotation
- admission/policies
- cluster DR

#### В работе

- cordon/drain
- component health
- cluster upgrades
- certificates
- etcd backup
- CNI/CSI failures

#### На собеседовании

1. control plane?
2. etcd потерян?
3. upgrade cluster?
4. вывести node?
5. Pod network?
6. expired cert?
7. restore cluster?

## DevOps Engineer

Автоматизация доставки приложений в production · CI/CD · Docker · Terraform · Cloud · GitOps

### Навыки по грейдам

#### Junior

**Поддержка существующего pipeline**

**Что знать**

- Git, Dockerfile, registry и теги образов.
- Jobs, runners, artifacts, cache и secrets.
- Основы декларативного деплоя в Kubernetes.

**Что уметь**

Правит pipeline под ревью, разбирает ошибки job и выкатывает приложение в тестовую среду.

**Как проверить**

Собери pipeline test → build → deploy. Покажи, что версия образа совпадает с развернутой.

#### Middle

**Доставка сервиса от коммита до production**

**Что знать**

- Terraform modules, state, locking и drift.
- Cloud IAM, сети, Helm и GitOps.
- Политики выкладки, approvals, rollback и OIDC.

**Что уметь**

Поднимает повторяемые окружения. Самостоятельно ведёт релизы, готовит откат, диагностирует сбои доставки.

**Как проверить**

Подними два окружения через IaC и GitOps. Вызови сбой релиза и продемонстрируй откат.

#### Senior

**Платформа доставки для нескольких команд**

**Что знать**

- Архитектура CI/CD и платформенных API.
- Цепочка поставки, изоляция и IAM.
- Метрики доставки, стоимость и риски миграций.

**Что уметь**

Проектирует общие пайплайны и стандарты, ведёт миграции платформы и измеряет эффект для команд.

**Как проверить**

Проведи пилот стандарта доставки для двух сервисов. Сравни время выкладки и долю неудачных изменений.

### 1. CI/CD

#### База

- pipeline as code
- stages/jobs/runner
- artifacts/cache
- variables/secrets
- rules/environments
- build/test/deploy

#### Углубление

- templates/matrix
- approvals
- rollback/canary
- security scans
- OIDC
- runner scaling

#### В работе

- править pipeline
- job logs
- build/push images
- artifacts/cache
- deploy/rollback
- ускорять jobs

#### На собеседовании

1. CI и CD?
2. artifact/cache?
3. secrets?
4. green pipeline, bad deploy?
5. rollback?
6. runner types?
7. защита prod?

### 2. Terraform + Cloud

#### База

- IaC/HCL
- provider/resource/data
- variables/outputs
- init/plan/apply
- state/modules
- IAM/VPC/compute/storage

#### Углубление

- backend/locking
- count/for_each
- lifecycle/import/drift
- module versions
- multi-env
- HA/KMS/cost

#### В работе

- fmt/validate/plan
- review/apply via CI
- modules/state
- IAM/network
- import/drift
- cost/quotas

#### На собеседовании

1. зачем state?
2. backend/locking?
3. resource/data/module?
4. count/for_each?
5. drift/import?
6. region/AZ?
7. safe CI apply?

### 3. GitOps + Argo CD

#### База

- Git source of truth
- Application
- sync/health/diff
- Helm/Kustomize
- drift/self-heal
- rollback via Git

#### Углубление

- ApplicationSet
- multi-cluster
- Projects/RBAC
- sync waves/hooks
- secrets
- progressive delivery

#### В работе

- review manifests
- watch sync/health
- inspect diff
- fix sync failure
- Git rollback
- promote releases

#### На собеседовании

1. что такое GitOps?
2. pull vs push?
3. что делает Argo?
4. drift/self-heal?
5. secrets?
6. rollback?
7. multi-cluster?

## Site Reliability Engineer (SRE)

Для SRE пригодится опыт эксплуатации и доставки сервисов в production.

Надёжность production и автоматизация ручной работы · SLO · observability · дежурства · инженерия надёжности

### Навыки по грейдам

#### Junior

**Работа с сигналами и первичный разбор инцидента**

**Что знать**

- SLI, SLO, SLA и error budget.
- Метрики, логи, базовый PromQL и алерты.
- Дежурство, эскалация и хронология инцидента.

**Что уметь**

Дежурит с наставником, разбирает алерты по runbook и автоматизирует одну повторяемую операцию.

**Как проверить**

Настрой SLI доступности и проведи учебный разбор алерта. Собери хронологию и ссылку на сигнал.

#### Middle

**Надёжность сервиса и ведение инцидентов**

**Что знать**

- SLI по пользовательскому сценарию.
- Burn-rate алерты и политика error budget.
- Планирование ёмкости, границы и сбои зависимостей.

**Что уметь**

Вместе с командой согласует SLO, координирует инцидент и доводит действия из постмортема до результата.

**Как проверить**

Проведи учение с деградацией сервиса. Проверь алерт, восстановление и расход error budget.

#### Senior

**Инженерия надёжности нескольких сервисов**

**Что знать**

- Домены отказа, load shedding и деградация.
- SLO зависимостей и системные риски.
- Приоритизация инвестиций в надёжность.

**Что уметь**

Ведёт межкомандные инциденты и учения, согласует политику error budget и уменьшает toil с измеримым эффектом.

**Как проверить**

Проведи межкомандное учение с отказом зависимости. Покажи пользовательский эффект и приоритизированный план мер.

### Надёжность сервиса

#### База

- SLI/SLO/SLA
- error budget
- availability/latency/errors
- toil
- on-call
- incident lifecycle
- postmortem

#### Углубление

- burn-rate alerts
- capacity planning
- load shedding
- graceful degradation
- chaos/game days
- reliability design

#### В работе

- SLO dashboards
- triage/on-call
- incident coordination
- postmortems/actions
- alert tuning
- уменьшение toil

#### На собеседовании

1. SLI/SLO/SLA?
2. что такое error budget?
3. как выбрать SLI?
4. шумный alert - что менять?
5. как вести incident?
6. что писать в postmortem?
7. как измерить toil?

## Практика

### Где потренироваться

Выбери тему, открой лабораторию или руководство и сохрани результат выполненной задачи.

#### [SadServers](https://sadservers.com/)

*В браузере · Linux / Ops / SRE*

Выбери поломку сервиса или DNS, найди причину и восстанови работу.

#### [Learn Git Branching](https://learngitbranching.js.org/?locale=ru_RU)

*В браузере · Git*

Ветки, merge, rebase и восстановление истории в симуляторе.

#### [Docker Learn](https://docs.docker.com/learn/paths/get-started-with-docker-containers/)

*Лаборатории · Docker*

Собери образ, запусти контейнер и подключи том или сеть.

#### [Killercoda](https://killercoda.com/kubernetes)

*В браузере · Kubernetes*

Потренируй kubectl, Deployment, Service и диагностику Pod.

#### [Ansible Getting Started](https://docs.ansible.com/projects/ansible/latest/getting_started/index.html)

*На своём стенде · Ops*

Создай inventory и playbook. Прогони дважды и проверь идемпотентность.

#### [GitHub Skills](https://github.com/skills/hello-github-actions)

*На GitHub · CI/CD*

Создай репозиторий упражнения, напиши workflow и проверь job logs.

#### [Terraform + Docker](https://developer.hashicorp.com/terraform/tutorials/docker-get-started/docker-build)

*Локально · IaC*

На локальном Docker пройди цикл init → plan → apply → destroy.

#### [Prometheus Alerting](https://prometheus.io/docs/tutorials/alerting_based_on_metrics/)

*На своём стенде · Observability*

Настрой правило и доставку алерта, воспроизведи условие срабатывания.

#### [Google SRE Workbook](https://sre.google/workbook/implementing-slos/)

*Упражнение по руководству · SRE*

Возьми шаблон SLO, определи SLI сервиса и составь политику error budget.

## Проект для портфолио

### Один сервис, три варианта проекта

Возьми небольшое HTTP-приложение с БД. Выбери одну роль. Добавь README со способом запуска и проверки.

#### Ops

Подними сервис на VM через Ansible. Сделай резервную копию и восстанови её в чистом окружении.

**Результат:** Playbook + runbook + протокол восстановления.

#### DevOps

Собери образ в CI и выкати его в Kubernetes через GitOps. Проверь откат неудачного релиза.

**Результат:** Pipeline + манифесты + лог отката.

#### SRE

Добавь метрики и SLO. Вызови сбой в учебном стенде, отработай алерт и восстановление.

**Результат:** Дашборд + правило алерта + постмортем.
