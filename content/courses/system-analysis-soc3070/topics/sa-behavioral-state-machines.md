---
id: sa-behavioral-state-machines
title: 'Behavioral state machines: states, events, guards and transitions'
examStatus: likely
estMinutes: 25
summary:
  en: 'A behavioral state machine shows the states that one object of a class passes through during its life, and the events that move it from one state to another. A transition is written trigger[guard] / action: the trigger is an event, the guard is a Boolean condition on attribute values that must be true for the transition, and the action is an atomic process. The initial state is a filled circle, the final state a circle with a filled inner circle. Validate each machine: every state must be reachable, every state except the final one must have an outgoing transition, guards must not overlap, and a black hole state (no way out) is usually a final state, a miracle state (no way in) an initial state.'
  ru: 'Поведенческий конечный автомат показывает состояния, через которые проходит один объект класса за время своей жизни, и события, переводящие его из одного состояния в другое. Переход записывается как trigger[guard] / action: триггер — событие, охранное условие (guard) — булево выражение по значениям атрибутов, которое должно быть истинно, действие — неделимый процесс. Начальное состояние — закрашенный круг, конечное — круг с закрашенным внутренним кругом. Проверка: каждое состояние достижимо, из каждого состояния кроме конечного есть переход, охранные условия не пересекаются; «чёрная дыра» (нет выхода) обычно является конечным состоянием, «чудо» (нет входа) — начальным.'
  uz: 'Xulq-atvor holatlar mashinasi sinf ob’ektining hayoti davomida oʻtadigan holatlarni va uni bir holatdan boshqasiga oʻtkazadigan hodisalarni koʻrsatadi. Oʻtish trigger[guard] / action shaklida yoziladi: trigger — hodisa, guard — atribut qiymatlariga bogʻliq mantiqiy shart (u rost boʻlsa oʻtish amalga oshadi), action — boʻlinmas jarayon. Boshlangʻich holat toʻldirilgan doira, yakuniy holat ichki doirasi toʻldirilgan aylana bilan belgilanadi. Tekshiring: har bir holatga erishish mumkin, yakuniy holatdan tashqari har biridan chiqish bor, guardlar bir-birini qoplamaydi; chiqishi yoʻq «qora chuqur» odatda yakuniy, kirishi yoʻq «moʻjiza» holat odatda boshlangʻich.'
terms: [behavioral-state-machine, state, transition, event, guard-condition, black-hole-state, miracle-state]
origin: ai-assisted
review:
  status: draft
  reviewer: null
  reviewedAt: null
sources:
  - sourceId: 'sha256:aedd3c315935313616dfeb85fb86d280971401c5caf58f670b7ff46bbe2eddfa'
    pages: '2-17, 21, 23'
    note: 'Lecture 12_1 "Behavioral state machines" (the elevator example is slide 23; the vending machine is slide 24, the notation diagrams are pictures)'
resources:
  - { title: 'UML state machine diagrams (OMG UML specification)', url: 'https://www.omg.org/spec/UML', kind: 'article', author: 'OMG' }
---

## Why it matters for the exam

Expect a state diagram for one object (the lecture's elevator and vending machine examples are the model) and a check of a given machine for black holes, miracle states and overlapping guards. The notation has to be exact: `trigger[guard] / action`.

## Definition and elements

A **behavioral state machine** is a dynamic model of **one instance** of a class: the states it passes through in response to events, with its responses and actions. Draw one only for objects whose behavior changes with their state; a simple object whose behavior never changes does not need one.

- A **state** is a set of values (of attributes and relationships) that describes the object at one point in its life. A "doing" state can carry a `do/behavior` that runs while the state is active.
- An **event** happens at a point in time and changes the object's attribute values, which can change its state.
- A **transition** is an arrow from a source state to a target state, labeled `trigger[guard] / action`, where each part is optional.
- A **guard condition** is a Boolean expression on attribute values; the transition happens only if it is true.
- An **action** is an atomic process: it cannot be interrupted, and it takes zero time in the model.

```mermaid Elevator (lecture slide 23): two floors, one button with values Up and Down, two lights
stateDiagram-v2
  [*] --> Ground
  Ground --> First : button = Up [elevator moves up] / light = Green
  First --> Ground : button = Down [elevator moves down] / light = Red
```

> [!NOTE]
> The lecture's elevator example uses the button value as the trigger. A reviewer may also want the lights to be states of their own; state which choice you made and why.

## Drawing one: the six steps

1. **Set context:** one instance of one class from the class diagram.
2. **Identify states:** the initial and final states mark the boundaries of the object's existence. The Book example lists Available, Checked out, Overdue, Requested, Being repaired and Damaged.
3. **Lay out:** put the initial state top left and the final state bottom right.
4. **Add transitions:** each with its event, guard and action.
5. **Validate:** every state is reachable, and every state except final can be left.

## Validation rules

| problem | what it looks like | what to do |
| --- | --- | --- |
| black hole state | enters, never leaves | usually a final state; add the missing final state or transition |
| miracle state | leaves, never entered | usually an initial state; add the missing transition in |
| overlapping guards | [x ≥ 0] and [x ≤ 0] both true at x = 0 | make guards mutually exclusive, e.g. [x > 0] and [x ≤ 0] |
| transition without an event | state never changes | every transition needs an event (a message and operation) |

The same reasoning as for activity diagrams: a black hole or miracle state is almost always a missing initial or final marker.

## Example: a vending machine (lecture slide 24)

A machine sells candy at 20 cents. It accepts nickels and dimes, gives no change, and releases a candy as soon as the deposit reaches 20 cents. Model the states by the amount deposited (0, 5, 10, 15 and "released"). The guards must not overlap: "deposit < 20" and "deposit ≥ 20". A coin deposited after release starts over.

```question q-sa-behavioral-state-machines-001
```

```question q-sa-behavioral-state-machines-002
```

```question q-sa-behavioral-state-machines-003
```

## Key points

- One state machine per class instance, only for objects whose behavior depends on their state.
- Transition notation: `trigger[guard] / action`; guards are Boolean and mutually exclusive.
- Initial state top left, final state bottom right; every state must be reachable and leaveable (except final).
- A black hole state is usually a final state; a miracle state is usually an initial state.
