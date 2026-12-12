---
id: sa-requirements-gathering
title: 'Requirements gathering: interviews, JAD, questionnaires, documents, observation; validation'
examStatus: likely
estMinutes: 30
summary:
  en: 'Interviews follow five steps: select interviewees, design questions, prepare, conduct and follow up, with a report within 48 hours. Closed-ended questions collect facts, open-ended ones rich information, and probing questions clarify; unstructured interviews come early, structured ones later. JAD brings 10 to 20 users together with a neutral facilitator and scribes; e-JAD is anonymous and 50–80% faster. Questionnaires reach many people but have low response rates; document analysis and observation describe the as-is system. Validation checks validity, consistency, completeness, realism and verifiability: an error found after delivery can cost up to 100 times more.'
  ru: 'Интервью проходит пять шагов: выбор собеседников, разработка вопросов, подготовка, проведение и последующие действия с отчётом в течение 48 часов. Закрытые вопросы собирают факты, открытые — развёрнутую информацию, уточняющие — проясняют; неструктурированные интервью проводят в начале, структурированные позже. JAD собирает 10–20 пользователей с нейтральным фасилитатором и секретарями; e-JAD анонимна и на 50–80% быстрее. Анкеты охватывают много людей, но дают низкий процент ответов; анализ документов и наблюдение описывают систему as-is. Проверка требований оценивает обоснованность, согласованность, полноту, реалистичность и проверяемость: ошибка, найденная после сдачи, может стоить до 100 раз дороже.'
  uz: 'Intervyu besh bosqichdan iborat: suhbatdoshlarni tanlash, savollarni ishlab chiqish, tayyorlanish, oʻtkazish va 48 soat ichida hisobot bilan keyingi harakatlar. Yopiq savollar faktlarni, ochiq savollar batafsil maʼlumotni toʻplaydi, aniqlashtiruvchi savollar esa oydinlashtiradi; tuzilmasiz intervyular boshida, tuzilmalilari keyinroq oʻtkaziladi. JAD 10–20 foydalanuvchini neytral fasilitator va kotiblar bilan yigʻadi; e-JAD anonim va 50–80% tezroq. Soʻrovnomalar koʻp odamni qamrab oladi, lekin javoblar ulushi past; hujjatlar tahlili va kuzatish as-is tizimni tavsiflaydi. Talablarni tekshirish asoslilik, izchillik, toʻliqlik, realistiklik va tekshiriluvchanlikni baholaydi: topshirilgandan keyin topilgan xato 100 baravargacha qimmatga tushishi mumkin.'
terms: [probing-question, structured-interview, joint-application-design, questionnaire, document-analysis, ethnography, requirements-validation, system-proposal]
origin: ai-assisted
review:
  status: draft
  reviewer: null
  reviewedAt: null
sources:
  - sourceId: 'sha256:c61613341311be5cf84c1df235dc3f03a46733ca9bc2f88c8b6921b0ea4eecd0'
    note: 'Lecture 6_1 Requirements Determination (viewer notes), slides 34–44 (interviews)'
  - sourceId: 'sha256:c15bf9eb7b6cdc7ce000484dc2292ab067f5552c763d833ec53aafb9bb6942c4'
    note: 'Lecture 6_2 Requirements Determination 2 (viewer notes), slides 4–37'
  - sourceId: 'sha256:d970840ae125ac750d47fd5a4e7f4a3ec68ee306640c4e99af3886c836471988'
    note: 'Syllabus weekly plan: week 6 = interviews, JAD, observation'
resources:
  - { title: "System Analysis and Design - Requirements Elicitation Techniques, interviews, JAD, questionnaires.", url: "https://www.youtube.com/watch?v=rQ-BxOeBCmk", kind: "video", author: "Charles Ed -- Math Computer Science Programming" }
  - { title: "Requirements Workshop - JAD Session (Example  workshop agenda)", url: "https://www.youtube.com/watch?v=s25hs8YazTo", kind: "video", author: "The Business Analysis Doctor - IIBA Certification" }
  - { title: "Joint application design", url: "https://en.wikipedia.org/wiki/Joint_application_design", kind: "article", author: "Wikipedia" }
---

## Why it matters for the exam

Week 6 of the syllabus is "Interviews, JAD, observation". The lecture's own review questions ask you to describe the five interview steps, compare closed-ended, open-ended and probing questions, and say when to use structured or unstructured interviews. The comparison table at the end is a natural exam question.

> [!NOTE]
> Built from notes taken while reading the view-only lectures in the E-class viewer. Slide numbers refer to those decks. Slides 23–33 of 6_2 carry a "SEN 301 Requirements Engineering" footer; they appear to be borrowed from another course.

## Why gathering matters

Gathering requirements also **builds political support** for the project and **trust and rapport** with the users who will decide whether to use the system. Involving people tells them their opinions are valued, so **all key stakeholders** must be included.

## Interviews (6_1)

The interview is the most commonly used technique, usually one interviewer and one interviewee. It has **five steps**:

1. **Select interviewees.** Make an interview schedule (who, when, for what purpose). Include managers *and* the staff who actually do the work, to get both high- and low-level perspectives.
2. **Design the questions.**
3. **Prepare.** Write an interview plan with the questions in order, anticipated answers and follow-ups, and segues between topics. Check the interviewee knows the areas you will ask about, and decide what to cut if time runs short.
4. **Conduct.** Build rapport so the interviewee tells the whole truth. Appear professional and unbiased, explain why you are there and why you chose them, and take careful notes of everything.
5. **Follow up.** Write the interview report **within 48 hours** and send it to the interviewee to check.

```mermaid-steps The five interview steps — step by step
flowchart LR
  a["1 · Select<br/>interviewees"]
  b["2 · Design<br/>questions"]
  c["3 · Prepare<br/>interview plan"]
  d["4 · Conduct<br/>rapport, notes"]
  e(["5 · Follow up<br/>report ≤ 48 h"])
  a e0@--> b
  b e1@--> c
  c e2@--> d
  d e3@--> e
%% step: Select interviewees: make a schedule (who, when, for what purpose). Include managers **and** the staff who do the work — high- and low-level perspectives.
  class a now
  class e0,e1,e2 path
  class b,c,d,e dim
  class e0,e1,e2,e3 dim
%% step: Design the questions: closed-ended for precise facts, open-ended for rich information, probing to follow up. Unstructured interviews come early, structured ones later.
  class a done
  class b now
  class e0 hot
  class c,d,e dim
  class e1,e2,e3 dim
%% step: Prepare an interview plan: questions in order, anticipated answers and follow-ups, segues between topics; decide what to cut if time runs short.
  class a,b done
  class c now
  class e0 path
  class e1 hot
  class d,e dim
  class e2,e3 dim
%% step: Conduct: build rapport so the interviewee tells the whole truth, appear professional and unbiased, explain why you are there, and take careful notes.
  class a,b,c done
  class d now
  class e0,e1 path
  class e2 hot
  class e dim
  class e3 dim
%% step: Follow up: write the interview report **within 48 hours** and send it to the interviewee to check.
  class a,b,c,d done
  class e now
  class e0,e1,e2 path
  class e3 hot
```

| Question type | What it is | Use it when |
|---|---|---|
| Closed-ended | needs a specific answer ("How many credit-card requests per day?") | you need precise facts |
| Open-ended | leaves room to elaborate; the interviewee controls what is revealed | you need rich information |
| [Probing](term:probing-question) | follows up on the last answer | an answer is unclear; to expand on or confirm it, and to show you are listening |

No type is better; mix them.
- **Unstructured interviews** come early, when the as-is process is unclear. They seek broad information with open-ended questions and are the hardest to conduct.
- [Structured interviews](term:structured-interview) come later. They use prepared, specific questions, more of them closed-ended.

Questions can be ordered **top-down** (broad → specific) or **bottom-up** (specific → broad). In practice analysts mix the two: broad, then specific, then broad again.

```question q-sa-requirements-gathering-001
```

```question q-sa-requirements-gathering-002
```

## Joint application development (JAD) (6_2)

[JAD](term:joint-application-design) was developed by IBM in the late 1970s. The project team, users and management work together to identify requirements, and it is often the most useful way to collect information from users.

- **10–20 users** meet under a trained **facilitator**. The facilitator sets the agenda and guides the discussion but stays **neutral**: no ideas or opinions of their own. They must be expert in both group process and systems analysis.
- One or two **scribes** record notes, often in CASE tools.
- **e-JAD** uses groupware: participants send ideas **anonymously** and at the same time, without fear of reprisal. It can cut session time by **50–80%**.

Five steps:
1. **Select participants**, as for interviews: a broad mix of levels, plus building political support. The hard part is getting everyone out of the office at once.
2. **Design the session.** Sessions run from half a day to several weeks; most JAD sessions last 5–10 days over three weeks, e-JAD 1–4 days in one week. Sessions often go beyond collecting information into analysis, such as building functional models together.
3. **Prepare.** Participants should know what is expected of them, for example bringing manuals to describe the as-is system or thinking about improvements beforehand.
4. **Conduct.** Follow a formal agenda and ground rules: follow the schedule, respect opinions, accept disagreement, one person talks at a time.
5. **Follow up.** Circulate a post-session report, which takes a week or two.

```question q-sa-requirements-gathering-003
```

## Questionnaires

A [questionnaire](term:questionnaire) is a set of written questions. It is used when you need input from **many people**, often for systems used outside the organization (customers, vendors).

1. **Select participants.** Send it to a representative **sample**. Expect low returns: **30–50%** for paper and e-mail, often only **5–30%** for web questionnaires.
2. **Design.** Respondents can't ask for clarification, so write very clear, mostly **closed-ended** questions that separate **facts** ("How often does a network problem occur?") from **opinions** ("Are network problems common?"). Decide how answers will be analyzed **before** sending it out.
   Guidelines:
   - start with non-threatening, interesting questions;
   - group items logically;
   - don't put important items at the very end;
   - don't crowd a page;
   - avoid abbreviations and biased terms;
   - number the questions;
   - pretest;
   - provide anonymity.
3. **Administer.** Explain why you are asking and why this person was chosen, give a return date, offer a small inducement or a summary of results, and follow up personally.
4. **Follow up.** Write the questionnaire report soon after the deadline.

## Document analysis and observation

- [Document analysis](term:document-analysis) helps understand the as-is system. Technical documentation is often missing or outdated, but reports, memos, policy and training manuals, org charts, forms and the existing user interface still help. **The strongest sign the system needs to change: users create their own forms or add information to existing ones.** Another sign is users needing several reports to get the information they want.
- **Observation** means watching the process being performed. You see reality rather than descriptions, which matters because many managers don't remember how they actually spend their time. It also checks the validity of interview and questionnaire answers.
- [Ethnography](term:ethnography) derives requirements from how people actually work and from their awareness of each other's activities. It is good for understanding existing processes but **cannot identify new features**. Focused ethnography, developed for air traffic control, combines it with prototyping.

```question q-sa-requirements-gathering-004
```

## Choosing a technique (6_2 slide 34)

| | Interviews | JAD | Questionnaires | Document analysis | Observation |
|---|---|---|---|---|---|
| Type of information | as-is, improvements, to-be | as-is, improvements, to-be | as-is, improvements | as-is | as-is |
| Depth | High | High | Medium | Low | Low |
| Breadth | Low | Medium | High | High | Low |
| Integration | Low | **High** | Low | Low | Low |
| User involvement | Medium | **High** | Low | Low | Low |
| Cost | Medium | Low–Medium | Low | Low | Low–Medium |

```mermaid The same table as one picture: depth vs breadth (Low / Medium / High from the slide table)
quadrantChart
  x-axis Narrow --> Broad
  y-axis Shallow --> Deep
  quadrant-1 Deep and broad
  quadrant-2 Deep but narrow
  quadrant-3 Shallow and narrow
  quadrant-4 Broad but shallow
  Interviews: [0.2, 0.82]
  JAD: [0.62, 0.82]
  Questionnaires: [0.82, 0.62]
  Document analysis: [0.82, 0.18]
  Observation: [0.18, 0.18]
```

```question q-sa-requirements-gathering-005
```

## Requirements validation and management

[Validation](term:requirements-validation) shows that the requirements describe the system the customer really wants. It matters because fixing a requirements error **after delivery can cost up to 100 times** as much as fixing an implementation error.

- **Checks**: validity, consistency (no conflicts), completeness, realism (feasible with the budget and technology), verifiability.
- **Techniques**: requirements reviews (systematic manual analysis, with both client and contractor staff), prototyping (an executable model), test-case generation.
- **Review checks**: verifiability, comprehensibility, traceability (the origin is stated), adaptability (can change without a large impact on other requirements).

**Requirements management** handles requirements that change during development and after the system goes into use. Track each requirement and the links between dependent ones, and use a formal change-proposal process. Requirements keep changing for three reasons:
- the business and technical environment changes after installation;
- the people who pay for the system are rarely the people who use it;
- large user communities have conflicting priorities, so the final requirements are a compromise.

```question q-sa-requirements-gathering-006
```

## The system proposal

The analysis phase ends with the [system proposal](term:system-proposal) (6_2 slides 35–37):

1. table of contents;
2. executive summary;
3. revised system request;
4. revised workplan;
5. revised feasibility analysis;
6. requirements definition;
7. functional model — activity diagram, use-case descriptions, use-case diagram;
8. structural models — CRC cards, class and object diagrams;
9. behavioral models — sequence and communication diagrams, behavioral state machines, CRUDE matrix;
10. appendices, such as questionnaire or interview results.

```question q-sa-requirements-gathering-007
```

## Key points

- Interview steps: select → design → prepare → conduct → follow up (report within 48 h).
- Closed-ended for facts, open-ended for rich information, probing to clarify. Unstructured interviews early, structured later.
- JAD: 10–20 users, a neutral facilitator, scribes; e-JAD is anonymous and 50–80% faster.
- Questionnaires reach many people (low response rates, closed-ended questions); document analysis and observation describe the as-is system.
- Validation checks: validity, consistency, completeness, realism, verifiability. A requirements error found after delivery can cost up to 100×.
