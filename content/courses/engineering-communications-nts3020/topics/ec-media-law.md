---
id: ec-media-law
title: 'Media law: defamation, privacy and copyright'
examStatus: unverified
estMinutes: 20
summary:
  en: 'Defamation damages someone''s good reputation: slander is spoken, libel is published. In most US states it is a tort, not a crime: the plaintiff must show that the defendant published a statement about them that was false, injurious and unprivileged. US courts recognize four kinds of damaging accusations, and there are three traditional defenses: truth (the best), privilege (absolute for officials acting officially; qualified for reporters who cover official proceedings fully, fairly and accurately) and fair comment and criticism. Actual malice means knowing a statement is false or recklessly disregarding the truth. Invasion of privacy covers intrusion and trespass, false light, embarrassing private facts and commercial use of a name or picture; consent and newsworthiness are the defenses. Copyright lasts for the author''s life plus 70 years, with a fair-use limit.'
  ru: 'Диффамация вредит чьей-то репутации: slander — устная, libel — опубликованная. В большинстве штатов США это гражданское правонарушение (tort), а не преступление: истец должен доказать, что ответчик опубликовал о нём ложное, причинившее вред и не защищённое привилегией утверждение. Суды США выделяют четыре вида порочащих обвинений, а традиционных защит три: правда (лучшая), привилегия (абсолютная для должностных лиц при исполнении; квалифицированная — для репортёра, освещающего официальные процедуры полно, честно и точно) и добросовестный комментарий и критика. Actual malice — знание о ложности или безрассудное пренебрежение правдой. Вторжение в частную жизнь — это проникновение и нарушение границ владения, «ложный свет», огласка неприятных личных фактов и использование имени или фото в рекламе; защиты — согласие и общественная значимость. Авторское право действует всю жизнь автора и 70 лет после смерти, с ограничением fair use.'
  uz: 'Tuhmat (defamation) kimningdir obroʻsiga zarar yetkazadi: slander — ogʻzaki, libel — eʼlon qilingan tuhmat. AQShning aksariyat shtatlarida bu jinoyat emas, fuqarolik huquqbuzarligi (tort): daʼvogar javobgar u haqida yolgʻon, zarar yetkazgan va imtiyoz bilan himoyalanmagan bayonotni eʼlon qilganini isbotlashi kerak. AQSh sudlari toʻrt turdagi sharmandali ayblovni ajratadi, anʼanaviy himoya usullari esa uchta: haqiqat (eng yaxshisi), imtiyoz (rasmiy vazifani bajarayotgan mansabdorlar uchun mutlaq; rasmiy jarayonlarni toʻliq, xolis va aniq yoritgan muxbir uchun malakali) va xolis sharh va tanqid. Actual malice — bayonot yolgʻon ekanini bilish yoki haqiqatga mutlaqo befarq qarash. Shaxsiy hayotga tajovuz — kirib borish va mulk chegarasini buzish, «yolgʻon yorugʻlik», noxush shaxsiy faktlarni oshkor qilish va ism yoki suratni reklamada ishlatish; himoyalar — rozilik va jamoatchilik ahamiyati. Mualliflik huquqi muallif umri davomida va vafotidan keyin 70 yil amal qiladi, fair use cheklovi bilan.'
terms: [defamation, slander, libel, tort, qualified-privilege, fair-comment, actual-malice, invasion-of-privacy, false-light, fair-use]
origin: ai-assisted
review:
  status: draft
  reviewer: null
  reviewedAt: null
sources:
  - sourceId: 'sha256:fc8002d1d924cd34b82fe519af45d387247a90d6e32dbd8a0fa18351ce024c7d'
    pages: '2-23'
    note: 'Media law slides (after the Missouri Group, News Reporting and Writing, 13th ed.; Nolo; Cornell LII; First Amendment Encyclopedia)'
resources:
  - { title: 'Defamation law made simple (Nolo)', url: 'https://www.nolo.com/legal-encyclopedia/defamation-law-made-simple-29718.html', kind: 'article', author: 'Nolo' }
---

## Why it matters for the exam

The media-law slides close the news-writing part of the course: what a reporter may and may not publish. They describe **United States law** as presented in the Missouri Group's news-reporting textbook; the law of Uzbekistan is not covered and may differ. The final exam's date, format and scope are **not announced**. Expect definitions (slander, libel, privilege) and short cases to classify.

## Defamation

Defamation law balances two interests: nobody should be able to ruin another person's life with lies, yet people must be able to speak freely without fear of being sued over every insult, disagreement or mistake.

[Defamation](term:defamation) is damaging someone's good reputation. It has two forms:

| | form | example |
| --- | --- | --- |
| [slander](term:slander) | a false **spoken** statement that damages a person's reputation | a false accusation made in a radio interview or a speech |
| [libel](term:libel) | a false **published** (written) statement that damages a person's reputation | the same accusation printed in a newspaper or posted online |

In most US states defamation is not a crime but a [tort](term:tort), a civil wrong: the defamed person (the **plaintiff**) can sue the person who defamed them (the **defendant**) for damages.

**What the plaintiff must show.**

```mermaid-steps Proving defamation, step by step
flowchart LR
  P["Published: the defendant published a statement about the plaintiff"] --> F["False: objectively false, not just an opinion"]
  F --> I["Injurious: e.g. fired, lost customers, shunned, harassed online"]
  I --> U["Unprivileged: no privilege protects it"]
  U --> W["Defamation proven"]
  %% step: First, the defendant published a statement about the plaintiff.
  class P now
  class F,I,U,W ghost
  %% step: The statement was false: objectively false. An opinion does not count.
  class P done
  class F now
  class I,U,W ghost
  %% step: It caused injury: a lost job, lost customers, friends turning away, online harassment.
  class P,F done
  class I now
  class U,W ghost
  %% step: It was unprivileged: no privilege (see the defenses) covers it.
  class P,F,I done
  class U path
  class W ghost
  %% step: Only when all four are shown is defamation proven.
  class P,F,I,U done
  class W hot
```

**Four damaging accusations.** US courts use four categories to help jurors decide whether a statement brought someone into hatred, contempt or ridicule:

1. accusing someone of a **crime**;
2. damaging someone in their **public office, profession or occupation**;
3. accusing someone of **serious immorality**;
4. accusing someone of having a **loathsome (contagious) disease**.

```question q-ec-media-law-001
```

```question q-ec-media-law-002
```

## Three defenses against libel

| defense | what it covers |
| --- | --- |
| **truth** | the **best** defense. In cases about matters of public concern, the burden of proof is on the plaintiff. |
| **privilege** | **absolute** privilege: legislators, judges and government executives may say anything, true or false, when acting officially, and so may participants in a judicial proceeding (attorney, clerk, judge) during it, because the public gains when officials speak freely. A reporter has a [qualified privilege](term:qualified-privilege) (neutral reporting, conditional privilege) to report what officials say, **provided the report is full, fair and accurate**; the slides add that a reporter may quote anything the US president says, even unofficially. |
| [fair comment](term:fair-comment) **and criticism** | the media and the public may publish **opinions** about public officials and public figures (actors, athletes, other newsworthy people) as long as they **do not misstate the facts** the opinion rests on and do not wrongly imply they hold undisclosed damaging information |

Two further constitutional standards apply: **[actual malice](term:actual-malice)**, which the US Supreme Court defines as knowing that a statement is false or showing reckless disregard for the truth, and **negligence** tests.

> [!TIP]
> Ken Paulson's keys to avoiding libel are four questions to ask before publishing: Have I reported **fully**? **Factually**? **Fairly**? **In good faith**?

```question q-ec-media-law-003
```

```question q-ec-media-law-004
```

```question q-ec-media-law-005
```

```question q-ec-media-law-006
```

## Invasion of privacy

[Invasion of privacy](term:invasion-of-privacy) violates a person's **right to be left alone**. A reporter risks a suit if they:

- physically **intrude** into a private area to get a story or picture (close to trespass);
- publish a misleading story or photo that portrays someone in a [false light](term:false-light);
- disclose true facts about someone's **private affairs** that would offend a person of ordinary sensibilities;
- use someone's **name or picture in an advertisement** or for trade.

**Defenses.** **Consent**, as long as your use does not go beyond the consent given, and **newsworthiness**: courts usually protect reporters covering matters of legitimate public interest. The exceptions are trespassing, false light and unwanted publicity.

- **Trespassing.** You may not enter private property without permission, even for a newsworthy story. Two staff members of *Life* magazine lost a privacy suit after posing as patients to enter a man's home for a story about a faith healer, even though they worked with the district attorney and the state health board. Enter only when the owner or renter invites you, and never by deception.
- **False light.** Reusing a photo of a careful pedestrian hit by a careless driver in a story about careless pedestrians could bring a suit for libel, false light, or both.

```question q-ec-media-law-007
```

```question q-ec-media-law-008
```

## Copyright and fair use

- A work is protected **from the moment it is fixed in tangible form**, published or not.
- Protection lasts for the **life of the author plus 70 years**. Works for hire and anonymous or pseudonymous works: **95 years** from publication or **100 years** from creation, whichever is shorter.
- [Fair use](term:fair-use) limits the owner's exclusive rights: quoting **small excerpts** without permission may be allowed. (This links back to the quoting rules of Part 1.)

**Political correctness**, the last slide adds, rests on the belief that speech or behaviour offensive to various groups should be eliminated, by regulations or penalties if necessary.

```question q-ec-media-law-009
```

```question q-ec-media-law-010
```

## Key points

- Defamation: damage to reputation. Slander = spoken; libel = published. In most US states a tort, not a crime.
- Plaintiff must show: published, false (not opinion), injurious, unprivileged.
- Four categories: crime, office or profession, serious immorality, loathsome disease.
- Defenses: truth (best), privilege (absolute for officials; qualified for full, fair, accurate reporting), fair comment and criticism.
- Actual malice: knowing falsity or reckless disregard for the truth. Paulson: fully, factually, fairly, in good faith.
- Privacy: intrusion/trespass, false light, private facts, commercial use; defenses: consent, newsworthiness.
- Copyright: life + 70 years (works for hire: 95 from publication or 100 from creation); fair use allows small excerpts.
