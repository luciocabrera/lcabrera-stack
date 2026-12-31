---
'@lcabrera/ui': patch
---

On back and forward, a table that scrolls in its own box returns to the position it had. That is the virtual layout, and a static table with `shouldFillHeight`, as a table and as cards. A list that loads by pages moves down as its pages load, until the reader scrolls, touches the table or presses a key. Two tables on one page each keep their own position. A changed filter or sort still starts at the top in the virtual layout and in a static table with `onLoadMore`, and a full reload starts at the top. There is nothing to set.
