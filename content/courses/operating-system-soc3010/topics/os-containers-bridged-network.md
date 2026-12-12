---
id: os-containers-bridged-network
title: 'Containers: a process in a box, Dockerfiles and bridged networking'
examStatus: unverified
estMinutes: 15
summary:
  en: 'A container is an ordinary process that the operating system shows less and gives less: it sees a smaller world and uses a smaller share of the machine. Containers exist because a program that works on one machine can fail on another, and a virtual machine is heavier than needed. A Dockerfile is one level above a Makefile: it describes how to build the whole box around the programs, and like a Makefile it rebuilds only what has changed. The project part of the slides is about bridged networking, whose diagrams were not extracted for this lesson.'
  ru: 'Контейнер — обычный процесс, которому операционная система показывает меньше и выделяет меньше: он видит меньший мир и использует меньшую долю машины. Контейнеры нужны, потому что программа, работающая на одном компьютере, может не работать на другом, а виртуальная машина тяжелее, чем нужно. Dockerfile стоит на уровень выше Makefile: он описывает, как собрать всю «коробку» вокруг программ, и, как Makefile, пересобирает только изменившееся. Часть слайдов для проекта посвящена сетевому мосту (bridged networking); его диаграммы в этом уроке не извлечены.'
  uz: 'Konteyner — operatsion tizim unga kamroq koʻrsatadigan va kamroq resurs beradigan oddiy jarayon: u kichikroq olamni koʻradi va mashina ulushining kamroq qismidan foydalanadi. Konteynerlar dastur bir kompyuterda ishlab, boshqasida ishlamasligi mumkinligi uchun kerak, virtual mashina esa kerakligidan ogʻirroq. Dockerfile — Makefile dan bir daraja yuqoridagi fayl: dasturlar atrofidagi butun «quti»ni qanday qurishni tasvirlaydi va Makefile kabi faqat oʻzgargan qismni qayta quradi. Loyiha uchun slaydlarning bir qismi bridged networking haqida; uning diagrammalari bu darsda ajratib olinmagan.'
terms: [container, dockerfile, makefile]
origin: ai-assisted
review:
  status: draft
  reviewer: null
  reviewedAt: null
sources:
  - sourceId: 'sha256:f5a33cebac1ef8a0b2a39e23993ab6aad75aaf2938adfee3bb3cc0650974d7ec'
    pages: '1-10'
    note: 'Slide 27 "Containers: a Process in a Box" (dated 8 Dec 2026, week 14). Text was extracted for slides 1–10; the diagrams (virtual machine vs container, bridged networking) are pictures and were not read.'
resources:
  - { title: 'Docker: Get started (official documentation)', url: 'https://docs.docker.com/get-started/', kind: 'article', author: 'Docker' }
---

## Why it matters for the exam

The instructor's E-class note says the final is based on the material after the midterm, up to the Files slide ("Topics Files: Names, Inodes and the Disk", with the Files presentation read only to page 11). Week 14 slides come after that point, so containers and the Makefile and journal slides are probably outside the final, but they are part of the course. The official announcement of the final's scope is still pending.

## A container is a process in a box

The slide's first lines: "A container is not a small computer. It is an ordinary process that the OS shows less, and gives less." Two ideas follow:

- **It is a normal process.** It runs on the same kernel as every other process on the machine. There is no second operating system inside it.
- **The box is what the OS limits:** what the process can see (its own view of files, processes and network) and how much of the machine it can use.

How the OS does this on Linux (namespaces limit what the process sees; control groups, cgroups, limit what it gets) is standard OS background, not text from these slides.

## The problem: it works on my machine

Slides 2 and 3 frame the problem. Many programs share one server, and a program runs on the programmer's laptop but fails on the server, because the server has other libraries and other settings. A container packages the program with what it needs, so the same box runs on both machines.

## Containers and virtual machines

Slides 4 and 6 compare a virtual machine with a container ("Why a Virtual Machine Is Not Enough", "Virtual Machine or Container?"). Their diagrams are pictures and are not reproduced here, so use the lecture slides for comparison questions.

## The Dockerfile: a Makefile one level up

> The slide: a [Makefile](term:makefile) says how to build our programs. A Dockerfile says how to build the whole box around them. Both rebuild only what has changed.

The slide then runs a web program without installing anything for it:

```bash
git clone https://github.com/docker/welcome-to-docker
cd welcome-to-docker
docker build -t welcome .
docker run -p 8089:3000 welcome
```

Then open localhost:8089 in the browser. In the run command, `-p 8089:3000` maps port 8089 on the host to port 3000 inside the container (the standard Docker meaning, not spelled out on the slide).

## Bridged networking (for the project)

Slide 9, "For Your Project: Bridged Networking", is a diagram slide whose content was not extracted. Do not rely on this section for exam answers until the slide has been read.

## Key points

- A container is an ordinary process that the OS shows less and gives less.
- It solves "works on my machine" by packaging the program with what it needs.
- A Dockerfile builds the box; like a Makefile, it rebuilds only what has changed.
- `docker run -p host:container` maps a host port to a port inside the container.

```question q-os-containers-bridged-network-001
```

```question q-os-containers-bridged-network-002
```

```question q-os-containers-bridged-network-003
```
