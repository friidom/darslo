---
id: os-shell-bash
title: 'The shell, job control and bash scripts'
examStatus: unverified
estMinutes: 30
summary:
  en: 'A shell is a user-space loop around four system calls: read a line, fork, exec in the child, waitpid in the parent — and store the result in $?. Exit codes: 0 success, 1–125 the program''s own meaning, 126 not executable, 127 not found, 128 + N killed by signal N. ( … ) runs in a subshell whose changes the parent never sees; { …; } runs in the current shell. Processes are grouped into process groups and sessions; job control moves jobs between foreground, background (&) and stopped (Ctrl-Z, fg, bg). A daemon has no terminal and is adopted by PID 1. Bash scripts: $0 $1 $@, export, let and $(( )), [ ] tests with -eq/-lt, -z/-n, -f/-d, &&/||, for loops, arrays and functions.'
  ru: 'Shell — это цикл в пользовательском пространстве вокруг четырёх системных вызовов: прочитать строку, fork, exec в ребёнке, waitpid в родителе — и записать результат в $?. Коды выхода: 0 успех, 1–125 смысл задаёт программа, 126 не исполняемый, 127 не найден, 128 + N убит сигналом N. ( … ) выполняется в подоболочке, её изменения родитель не видит; { …; } — в текущей оболочке. Процессы объединены в группы процессов и сессии; управление заданиями переводит их между foreground, background (&) и stopped (Ctrl-Z, fg, bg). Демон не имеет терминала, его усыновляет PID 1. Скрипты bash: $0 $1 $@, export, let и $(( )), проверки [ ] с -eq/-lt, -z/-n, -f/-d, &&/||, циклы for, массивы и функции.'
  uz: 'Shell — foydalanuvchi fazosidagi toʻrtta tizim chaqiruvi atrofidagi tsikl: qatorni oʻqish, fork, bolada exec, ota-onada waitpid — va natijani $? ga yozish. Chiqish kodlari: 0 muvaffaqiyat, 1–125 dasturning oʻz maʼnosi, 126 bajarib boʻlmaydi, 127 topilmadi, 128 + N N-signal bilan oʻldirilgan. ( … ) subshell da bajariladi, uning oʻzgarishlarini ota-ona koʻrmaydi; { …; } joriy shell da. Jarayonlar jarayon guruhlari va sessiyalarga birlashtirilgan; vazifalarni boshqarish ularni foreground, background (&) va stopped (Ctrl-Z, fg, bg) orasida koʻchiradi. Demonning terminali yoʻq, uni PID 1 asrab oladi. Bash skriptlari: $0 $1 $@, export, let va $(( )), [ ] tekshiruvlari -eq/-lt, -z/-n, -f/-d bilan, &&/||, for tsikllari, massivlar va funksiyalar.'
terms: [shell, exit-status, subshell, process-group, job-control, daemon, environment-variable]
origin: ai-assisted
review:
  status: draft
  reviewer: null
  reviewedAt: null
sources:
  - sourceId: 'sha256:8ea2767ed09209dabcf00ada1c3239f18f8a3f331ec4b3e526569b058e586414'
    pages: '2-24'
    note: 'Slide 4 The Shell and CPU Scheduling (week 2): the shell loop, $?, subshells, sessions, job control, daemons, trap, bash scripting'
resources:
  - { title: 'OSTEP Ch. 5 — Interlude: Process API (the shell, fork + exec)', url: 'https://pages.cs.wisc.edu/~remzi/OSTEP/cpu-api.pdf', kind: 'article', author: 'Arpaci-Dusseau' }
  - { title: 'GNU Bash Reference Manual', url: 'https://www.gnu.org/software/bash/manual/bash.html', kind: 'article', author: 'GNU' }
---

## Why it matters for the exam

The shell is where the week-1 system calls meet: everything a shell does is **fork, exec, wait — and a variable named `$?`**. The midterm used exactly this: a process killed by a signal and the value `echo $?` prints. The final's scope is **not announced**; this lesson covers the shell half of Slide 4 (the second half of the deck is scheduling — see the next lesson).

## A shell is a loop around four system calls

A [shell](term:shell) is an ordinary user-space program — everything it does, you can do in C. It talks to the OS interactively or by means of a script. The read–eval–print loop, in pseudo-code from the slide:

```c
while (1) {
    line = read_line("$ ");               /* 1. read */
    argv = parse(line);                   /* 2. split into words */
    if (is_builtin(argv)) { run_here(argv); continue; }
    pid = fork();                         /* 3. a copy of the shell */
    if (pid == 0)
        execvp(argv[0], argv);            /*    child: new brain */
    waitpid(pid, &status, WUNTRACED);     /* 4. parent: next of kin */
    last_status = decode(status);         /*    becomes $? */
}
```

```mermaid-steps One command through the shell loop: $ ls -l
flowchart TD
  r["read line"] e1@--> p["parse: ls, -l"]
  p e2@--> b{"builtin?"}
  b e3@-->|"no"| f{{"fork"}}
  b e4@-->|"yes: cd, export, exit"| h["run in the shell itself"]
  f e5@--> c["child: execvp ls"]
  f e6@--> w["parent: waitpid"]
  c e7@--> x["ls exits with a status"]
  x e8@--> w
  w e9@--> s["status → $?"]
%% step: The shell prints the prompt and reads a line.
  class p,b,f,h,c,w,x,s ghost
  class e1,e2,e3,e4,e5,e6,e7,e8,e9 ghost
  class r now
%% step: It splits the line into words — argv = {"ls", "-l", NULL}.
  class b,f,h,c,w,x,s ghost
  class e2,e3,e4,e5,e6,e7,e8,e9 ghost
  class r done
  class p now
  class e1 hot
%% step: Builtins (cd, export, exit) must run inside the shell — a child's cd would change only the child's directory. ls is not a builtin.
  class f,h,c,w,x,s ghost
  class e5,e6,e7,e8,e9 ghost
  class r,p done
  class b now
  class h dim
  class e4 dim
%% step: fork: a copy of the shell. The child execs ls (new brain, same hands — same terminal, same open files).
  class w,x,s ghost
  class e6,e8,e9 ghost
  class r,p,b done
  class f,c now
  class h dim
  class e4 dim
%% step: The parent waits; when ls exits, the decoded status becomes $? and the loop starts again.
  class r,p,b,f,c done
  class w,x,s now
  class h dim
  class e4 dim
  class e3,e5,e7,e8,e9 path
```

## `$?`: the canonical table of exit codes

[`$?`](term:exit-status) is the shell variable holding the **last command's exit status** — last week's death certificate.

| `$?` | meaning |
| --- | --- |
| 0 | **Success.** The only value `if` treats as true. |
| 1–125 | The program's own meaning (`grep`: 1 = no match, 2 = error); `false` gives 1 |
| 126 | Found, but **not executable** (no `x` bit, or a directory) |
| 127 | **Not found** — a typo, or not on `PATH` |
| 128 + N | **Killed by signal N**: 130 Ctrl-C (2), 137 `kill -9`, 139 segfault (11), 143 `SIGTERM` (15) |

> [!TIP]
> Read the number backwards: above 128, subtract 128 and you have the signal. 134 → 6 (SIGABRT, e.g. a double free), 137 → 9.

```question q-os-shell-bash-001
```

## Subshells: `( … )` versus `{ …; }`

A [subshell](term:subshell) is a **child copy** of the current shell (a fork). It inherits everything — variables, functions, options — but any change it makes is invisible to the parent.

```bash
x=1
( x=42; echo "inside: $x" )      # inside: 42   — a subshell
echo "outside: $x"               # outside: 1

{ x=42; echo "inside: $x"; }     # inside: 42   — the CURRENT shell
echo "outside: $x"               # outside: 42
```

Braces need spaces after `{` and a `;` (or newline) before `}`.

```question q-os-shell-bash-002
```

## Sessions and process groups

How the kernel organises processes around terminals:

- **Process** — a running program, with a PID.
- [Process group](term:process-group) — a set of processes with a shared **PGID**; signals can target the whole group. One member is the group leader (PGID = its PID). Each pipeline/job of the shell gets its own group.
- **Session** — a collection of process groups with a shared **SID**, usually tied to one controlling terminal. Its leader is the session leader (your login shell).

```text
$ ps -eo pid,ppid,pgid,sid,tty,stat,comm
  PID  PPID  PGID   SID TT     STAT COMMAND
 1234  1200  1234  1234 pts/0  Ss   bash     ← session & group leader
 1500  1234  1500  1234 pts/0  S+   vim      ← own group, foreground (+)
 1600  1234  1600  1234 pts/0  S    sleep    ← own group, background
```

**Signals to a group:** `kill -INT -1500` sends SIGINT to the whole group 1500 — note the minus sign in front of the number.

## Job control: foreground, background, stopped

[Job control](term:job-control) lets one terminal juggle several jobs:

| state | what it means | how |
| --- | --- | --- |
| **Foreground** | owns the terminal, reads input, receives Ctrl-C | started normally: `vim file` |
| **Background** | runs but does not own the terminal; trying to read → SIGTTIN (stops it) | started with `&`: `sleep 60 &` |
| **Stopped** | suspended by Ctrl-Z (SIGTSTP), frozen in memory | resume with `fg` or `bg` |

```text
$ long-task
^Z                         # suspend
[1]+  Stopped   long-task
$ jobs                     # list jobs
[1]-  Stopped   long-task
[2]+  Running   sleep 60 &
$ bg %1                    # resume job 1 in the background
$ fg %2                    # bring job 2 to the foreground
$ fg                       # the most recent job (the + one)
```

Ctrl-C and Ctrl-Z go to the **foreground process group** only — that is why a background `sleep 60 &` survives your Ctrl-C.

## Daemons and `trap`

A [daemon](term:daemon) is a long-running background service: it has **no controlling terminal**, usually starts at boot, and is an orphan — its parent is `init`/systemd (PID 1). Examples: `sshd`, `crond`, `nginx`, `systemd` itself. On Linux you daemonise a program with a systemd unit file (`/etc/systemd/system/telegram-bot.service` with `[Unit] Description=…` and `[Service] ExecStart=/usr/local/bin/telegram-bot.sh`), then `sudo systemctl enable telegram-bot` so it starts automatically after a reboot.

The `trap` builtin registers a command to run when the shell receives a signal — the shell's version of a signal handler:

```bash
trap 'echo "Caught Ctrl+C!"' SIGINT    # what to do, when to do it
trap 'rm -f /tmp/my.lock' EXIT         # cleanup when the script finishes
```

## Bash scripts: the minimum

A script is a text file of shell commands run by an interpreter (bash), not compiled: slower than a compiled program, but it runs on any system that has bash.

```bash
#!/usr/bin/env bash
echo "hello from $0"        # the script's name
echo "first arg: $1"
echo "all args: $@"
```

```text
$ chmod 700 hello.sh        # without the x bit: $? = 126
$ ./hello.sh one two
hello from ./hello.sh
first arg: one
all args: one two
```

**Variables and quoting.** `name="Ana"` — **no spaces around `=`** (`name = "Ana"` runs a command called `name`). Double quotes expand variables, single quotes do not: `echo "$name"` → Ana, `echo '$name'` → $name.

**Environment variables.** A plain variable is local to this shell. [`export`](term:environment-variable) puts it into the environment so **child processes** get a copy; a child that changes its copy does not change the parent's.

```bash
x=hello
bash -c 'echo "[$x]"'     # []        — the child has no x
export x
bash -c 'echo "[$x]"'     # [hello]
```

`HOME` is the default directory for `cd`; `PATH` is the colon-separated list of directories searched when you type a command (`PATH=$PATH:.` adds the current directory). `read name` reads a line from the keyboard into a variable.

```question q-os-shell-bash-003
```

**Arithmetic.** `let X=10+2*7` → 24; `$((expression))` (or the old `$[expression]`) evaluates inline: `echo "$((123+20))"` → 143. Inside `let` and `$(( ))` variable names can be used without `$`.

**Conditions.** `if [ expression ]; then … elif [ … ]; then … else … fi` — put **spaces after `[` and before `]`**, and around operators.

| kind | operators |
| --- | --- |
| strings | `=` equal, `!=` not equal, `-n s` length > 0, `-z s` length = 0, `[ s ]` not empty |
| numbers | `-eq` `-ne` `-gt` `-ge` `-lt` `-le` |
| files | `-e` exists, `-f` regular file, `-d` directory, `-s` size > 0, `-r` `-w` `-x` permissions |
| logic | `!` not, `-a` and, `-o` or (inside `[ ]`) |

Between commands: `A && B` runs B only if A succeeded ($? = 0); `A || B` runs B only if A failed. Classic: `cd /srv/app || exit 1`. The two operators have equal precedence and group from the left: `A || B && C` means `(A || B) && C`.

**Loops, arrays, functions.**

```bash
sum=0
for num in 1 2 3 4 5; do
    let "sum = $sum + $num"
done
echo $sum                     # 15

for x; do echo "$x"; done     # no list → loops over the script's arguments

pet=(dog cat fish)
echo ${pet[0]}                # dog
for p in ${pet[*]}; do echo $p; done

hello() { echo "You are in function hello()"; }
hello                         # called by name, like a command
```

```question q-os-shell-bash-004
```

## Key points

- A shell = read, parse, (builtin?) fork, exec in the child, waitpid in the parent, status → `$?`. Builtins like `cd` and `export` must run in the shell itself.
- `$?`: 0 success · 1–125 program's own · 126 not executable · 127 not found · 128 + N killed by signal N (130, 137, 139, 143).
- `( … )` = subshell (a fork): its changes vanish. `{ …; }` = current shell.
- Process group (PGID) ⊂ session (SID) ⊂ terminal. `kill -SIG -PGID` hits the whole group.
- Foreground / background (`&`) / stopped (Ctrl-Z = SIGTSTP); `jobs`, `fg`, `bg`. Ctrl-C goes to the foreground group.
- Daemon: no terminal, parent PID 1, started by systemd. `trap 'cmd' SIGNAL` = handler in the shell.
- Bash: `name=value` (no spaces), `export` for children, `$(( ))`, `[ … ]` with spaces, `-eq/-lt`, `-z/-n`, `-f/-d`, `&&`/`||`, `for … do … done`, arrays, functions.
