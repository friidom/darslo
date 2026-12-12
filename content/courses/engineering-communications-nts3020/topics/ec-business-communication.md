---
id: ec-business-communication
title: 'Business communication: why it matters, how it works, and ethics'
examStatus: unverified
estMinutes: 25
summary:
  en: 'Communication helps a company in three areas: operations, intelligence and relationships. Being a professional means striving to excel, being dependable, a team player, courteous, ethical and positive. The conventional communication model has eight steps, from the sender''s idea through encoding, producing, transmitting, receiving and decoding to the audience''s response and feedback; the social communication model makes everyone a participant. Communication technology makes communication more effective and efficient, improves research, supports decisions and removes barriers. An ethical dilemma is an unclear choice between alternatives; an ethical lapse is a clearly unethical choice made on purpose. Business messages aim to inform, to request or persuade, and to build goodwill; good ones are clear, complete and correct, save the reader''s time and build goodwill. PAIBOC (purpose, audience, information, benefits, objections, context) helps analyze any message.'
  ru: 'Коммуникация помогает компании в трёх областях: операции, разведка (intelligence) и отношения. Быть профессионалом — стремиться к лучшему, быть надёжным, командным, вежливым, этичным и позитивным. Традиционная модель коммуникации состоит из восьми шагов: от идеи отправителя через кодирование, оформление, передачу, получение и декодирование до ответа и обратной связи аудитории; социальная модель делает участником каждого. Технологии делают коммуникацию эффективнее и экономичнее, улучшают поиск информации, помогают принимать решения и снимают барьеры. Этическая дилемма — неясный выбор между вариантами; этический проступок — сознательный, явно неэтичный выбор. Деловые сообщения информируют, просят или убеждают и создают доброжелательность (goodwill); хорошие сообщения ясны, полны и корректны, экономят время читателя и создают goodwill. PAIBOC (цель, аудитория, информация, выгоды, возражения, контекст) помогает анализировать любое сообщение.'
  uz: 'Kommunikatsiya kompaniyaga uch sohada yordam beradi: operatsiyalar, axborot (intelligence) va munosabatlar. Professional boʻlish — eng yaxshisiga intilish, ishonchli, jamoaviy, xushmuomala, axloqli va ijobiy boʻlish demakdir. Anʼanaviy kommunikatsiya modeli sakkiz bosqichdan iborat: joʻnatuvchining gʻoyasidan kodlash, tayyorlash, uzatish, qabul qilish va dekodlash orqali auditoriya javobi va qayta aloqasigacha; ijtimoiy model esa hammani ishtirokchiga aylantiradi. Texnologiyalar kommunikatsiyani samaraliroq va tejamliroq qiladi, izlanishni yaxshilaydi, qaror qabul qilishga yordam beradi va toʻsiqlarni olib tashlaydi. Axloqiy dilemma — variantlar orasidagi noaniq tanlov; axloqiy xato — ongli ravishda qilingan, aniq axloqsiz tanlov. Ish xabarlari xabardor qiladi, soʻraydi yoki ishontiradi va xayrixohlik (goodwill) yaratadi; yaxshi xabarlar aniq, toʻliq va toʻgʻri boʻladi, oʻquvchi vaqtini tejaydi va goodwill yaratadi. PAIBOC (maqsad, auditoriya, axborot, foyda, eʼtirozlar, kontekst) har qanday xabarni tahlil qilishga yordam beradi.'
terms: [communication-process-model, social-communication-model, ethical-dilemma, ethical-lapse, goodwill, paiboc]
origin: ai-assisted
review:
  status: draft
  reviewer: null
  reviewedAt: null
sources:
  - sourceId: 'sha256:4782ad023eec0ab12054d54795d7bff50f8fc2115ecce034b3f04185c3dc07d0'
    pages: '2-29'
    note: '7.1 Professional communication in a digital, social, mobile world (textbook chapter 1; learning objectives and their summary)'
  - sourceId: 'sha256:e209bf2bfe66b061c8046d153a569198947f3e9db7afc89840ed75fd365fae12'
    pages: '2,14'
    note: '7.3 Business communication, management and success (textbook module 1; learning objectives and summary)'
resources: []
---

## Why it matters for the exam

Part 3 of the course turns to **business communication**: the syllabus promises "the fundamentals of business communications" and messages that are clear, concise, coherent and complete. The week-7 readings are textbook chapters; this lesson follows their learning objectives and chapter summaries. The final exam's date, format and scope are **not announced**. Expect lists (benefits, purposes, criteria), the communication model and PAIBOC.

## Why communication matters

Whatever your field, you must share information: the best idea is worthless if you cannot express it clearly and persuasively. Writing and speaking matter more the higher you rise in an organization. For the company, communication helps in **three areas**:

| area | what communication does |
| --- | --- |
| **operations** | fast, effective communication between managers and staff, within and between departments, and with outside partners |
| **intelligence** | keeps an "ear to the ground" for new opportunities, risks and coming problems |
| **relationships** | strengthens the connections between the company and all its stakeholders |

**Communicating as a professional** starts with *being* one: striving to excel, being dependable and accountable, being a team player, showing etiquette, making ethical decisions and keeping a positive outlook. Professionals are expected to acquire, process and share information (with digital fluency and critical thinking), build good working relationships, represent the employer well in public and on social media, follow the standards of good writing and speaking, and use the company's communication tools efficiently.

```question q-ec-business-communication-001
```

## How communication works

The **conventional** [communication process model](term:communication-process-model) has eight steps:

```mermaid-steps The conventional communication process
flowchart LR
  I["1 Idea"] --> E["2 Encode"]
  E --> P["3 Produce"]
  P --> T["4 Transmit"]
  T --> R["5 Receive"]
  R --> D["6 Decode"]
  D --> S["7 Respond"]
  S --> F["8 Feedback"]
  F -.-> I
  %% step: The sender has an idea to share.
  class I now
  class E,P,T,R,D,S,F ghost
  %% step: The sender encodes the meaning of the idea as a message.
  class I done
  class E now
  class P,T,R,D,S,F ghost
  %% step: The sender produces the message in a medium that can be transmitted.
  class I,E done
  class P now
  class T,R,D,S,F ghost
  %% step: The sender transmits the message through a channel.
  class I,E,P done
  class T now
  class R,D,S,F ghost
  %% step: The audience receives the message.
  class I,E,P,T done
  class R now
  class D,S,F ghost
  %% step: The audience decodes the message to extract its meaning.
  class I,E,P,T,R done
  class D now
  class S,F ghost
  %% step: The audience responds to the message.
  class I,E,P,T,R,D done
  class S path
  class F ghost
  %% step: The audience may give feedback to the sender, and the cycle can start again.
  class I,E,P,T,R,D,S done
  class F hot
```

In the conventional model the receivers are often **passive**. The [social communication model](term:social-communication-model) uses social media tools to create an **interactive, participative** environment in which everyone can join the conversation.

**Technology.** Communication technology has five main benefits: it makes communication (1) more **effective** and (2) more **efficient**, (3) improves **research**, (4) helps with **decision-making** and (5) **removes barriers**. Three innovations are reshaping business communication: social and workgroup systems, **mobile** communication and **intelligent** communication technologies.

```question q-ec-business-communication-002
```

```question q-ec-business-communication-003
```

```question q-ec-business-communication-004
```

## Ethics

**Ethics** are the accepted principles of right and wrong that govern behaviour and decisions in a society. They matter especially in business because communication is the **public face** of a company and stakeholders watch it closely.

| | what it is | example |
| --- | --- | --- |
| [ethical dilemma](term:ethical-dilemma) | the choice is **unclear**: two or more alternatives seem equally right or equally wrong | telling the team about coming layoffs now (honest) or waiting until it is official (as promised to management) |
| [ethical lapse](term:ethical-lapse) | a **conscious** choice that is **clearly** unethical | knowingly hiding a product defect from customers |

Five questions for an ethical choice: Is my intention honourable and respectful of the audience? Am I giving them all the information they need to decide? Have I considered the effect on everyone affected? Am I respecting the legal and moral rights of anyone whose ideas or information I use? Could another approach produce a better outcome for everyone?

The course also builds **six related skills**: critical thinking, collaboration, knowledge application and analysis, business ethics and social responsibility, information technology skills and data literacy.

```question q-ec-business-communication-005
```

## What business messages are for

The second reading (module 1 of a business-writing textbook) adds:

- People write things down to create a **record**, to convey complex data, to make things convenient for the reader, to save money and to get their message across better.
- **Internal** documents go to people inside the organization; **external** documents go to clients, customers, suppliers, stockholders, the government, the media and the public.
- Business messages have **three basic purposes**: to **inform**, to **request or persuade**, and to build [goodwill](term:goodwill). Most messages have more than one.
- Poor writing is expensive: in the textbook's estimate, a one-page message that took an hour to plan, write and revise cost about $21; bad writing wastes time and effort and risks goodwill.
- Good business writing meets **five criteria**: it is **clear, complete and correct**, it **saves the reader's time** and it **builds goodwill**.
- No single wording works for every reader. Ask: What is at stake, and for whom? Should you send a message at all? Which channel? What should you say, and how?

**PAIBOC.** Use these six questions to analyze any business communication problem ([PAIBOC](term:paiboc)):

| letter | question |
| --- | --- |
| **P** | What are your **purposes** in writing or speaking? |
| **A** | Who is your **audience**, how do its members differ, and what matters about them for this message? |
| **I** | What **information** must the message include? |
| **B** | What reasons or reader **benefits** support your position? |
| **O** | What **objections** can you expect, and which negative elements must you de-emphasize or overcome? |
| **C** | How will the **context** (your relationship, morale, the economy, the time of year) affect the response? |

A good solution solves the organization's problem **and** meets the needs of the writer, the organization and the audience. To think creatively, the module suggests brainstorming, working within limits, looking for problems worth solving, arguing constructively and questioning conventional wisdom.

```question q-ec-business-communication-006
```

```question q-ec-business-communication-007
```

```question q-ec-business-communication-008
```

```question q-ec-business-communication-009
```

## Key points

- Communication benefits operations, intelligence and relationships; it matters more as you rise.
- Conventional model: idea, encode, produce, transmit, receive, decode, respond, feedback. Social model: interactive and participative.
- Technology: more effective, more efficient, better research, better decisions, fewer barriers.
- Ethical dilemma = unclear choice; ethical lapse = clearly unethical choice made on purpose.
- Purposes of business messages: inform, request or persuade, build goodwill.
- Five criteria: clear, complete, correct, saves the reader's time, builds goodwill.
- PAIBOC: purpose, audience, information, benefits, objections, context.
