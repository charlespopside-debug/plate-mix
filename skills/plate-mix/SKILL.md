# Plate Mix · Fixed layouts for short label runs

Use this card when a shop combines several equal-size labels on one plate. Ask for the number of usable positions per sheet, a positive order quantity for each design and its individual overrun cap in pieces. If a cap is missing, ask. Never silently interpret a percentage as a count. One layout repeats on every sheet, empty positions are allowed, and there is no spoilage or plate change. Count whole good sheets only. Stop and request a different model for variable artwork per sheet or unequal sizes.

## Minimum sheets · 单版拼印

For S positions and positive quantities q[i] with nonnegative overrun limits e[i], start at ceil(sum(q)/S). Stop after min(q[i]+e[i]) because every design needs at least one position. At each integer sheet count n, assign k[i] = ceil(q[i]/n). If sum(k) exceeds S, that run is too short. If any n*k[i] exceeds q[i]+e[i], that design exceeds its cap. Any larger assignment can only worsen the offending limit. Otherwise k is a feasible plate and the first such n is optimal. Each design is already at its smallest possible count on this run. Leave spare positions unprinted.

每张版式相同，每款都要印够，各自的多印上限按件核对，不能拿别款的余量抵扣。按整张数从小到大查，给每款分配刚好够用的最少格数。报告每款占格、印数、多印数和空格；无解时说明限定条件，不能自行放宽客户约定。

## One blank · Tea overrun · 留白

A six-position plate carries Peach 60, Tea 40, Plum 30. Extra pieces allowed are 0, 20, 0 respectively. The area bound is 22 sheets. Runs from 22 through 29 each need at least 3 + 2 + 2 positions. With 30 sheets, assign 2 + 2 + 1 and keep the last cell blank. That yields 60, 60, 30. Only Tea has extra pieces, exactly 20. An extra occupied position would add 30 pieces to a design and violate its cap.

六格同版，桃、茶、梅分别订 60、40、30 枚，仅茶可多印 20 枚。最少印 30 张，每张排 2、2、1 格，空 1 格。

## One less · Tight cap · 无解

Keep the same six slots and orders of 60, 40, 30. Reduce the Tea allowance by one piece to 19. At most 30 sheets are possible because Plum needs exactly 30 pieces. Every run below 30 needs at least seven positions. At 30, Tea would need two positions and produce 60 pieces despite a ceiling of 59. No single plate works. Ask whether the customer approves 20 extra Tea pieces or wants a separately costed second layout. Do not assume approval.

茶最多多印 19 枚时，30 张会多出 20 枚，少印一张又排不下。单版无解，须先确认能否更改约束。

## Full plate · Rounding check · 满版

Six slots. Orders are 70, 49, 25 with allowances of 5, 1, 0. At 24 sheets the minimum positions are 3, 3, 2. At 25 sheets a 3, 2, 1 plate yields 75, 50, 25, exactly at the three caps. Twenty-six sheets would exceed the Plum cap. Feasibility can disappear as the run grows, so binary search on "is this count feasible?" is unsafe.

桃、茶、梅分别订 70、49、25 枚，最多多印 5、1、0 枚。24 张虽然总格数够，各款取整后仍需八格。25 张按 3、2、1 格满版正好。

## Agent handoff · 交付

Return the integer layout in input order, good sheets, counts, excess by design, unused positions and the first binding constraint on a shorter run. Distinguish a feasible mathematical layout from a production quote. Check die geometry, permitted blank cells, spoilage, setup and approval with the shop before production. A Knolo receipt records retrieval. Check calculations separately.

交给印厂确认刀模、留白、损耗及开机条件后再报价。本卡只计算合格成品张数。
