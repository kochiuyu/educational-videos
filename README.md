# Educational Videos

Public catalog of lesson videos by Prof. Chiu Yu KO. The site is a static GitHub Pages project at [https://kochiuyu.github.io/educational-videos/](https://kochiuyu.github.io/educational-videos/). It does not host, upload, or transcode video files. Each video page plays the recording with a standard YouTube iframe (`https://www.youtube.com/embed/VIDEO_ID`).

The public channel [https://www.youtube.com/@ChiuYuKo](https://www.youtube.com/@ChiuYuKo) is listed for attribution only. This site does not scrape or mirror the channel. A video appears here only when it is in the allowlist.

## What is listed

`catalog/allowlist.json` is the source of truth. The copy in this repository is the verified catalog as of **2026-12-22** (Asia/Hong_Kong): **539** videos, **171** distinct lessons.

| Collection | Lessons | Videos |
| --- | ---: | ---: |
| STAT lessons | 78 | 312 |
| LAE 101 | 10 | 10 |
| Economics Shorts | 25 | 25 |
| LAE What-is | 9 | 45 |
| Micro Cases | 42 | 126 |
| Tea Shorts | 7 | 21 |

STAT lessons by module:

| Module | Topics in the allowlist | Videos |
| --- | --- | ---: |
| M01 | T01–T15 | 60 |
| M02 | T01–T15 | 60 |
| M03 | T01–T15 | 60 |
| M04 | T01–T10 | 40 |
| M05 | T01–T08 | 32 |
| M06 | T01–T15 | 60 |

Each STAT topic has four language tracks: English · 简体 slides, 普通话 · English slides, 粵語 · English slides, and 普通话.

M06, STAT M06 · 咖啡连锁的回归诊断与建模, is 15 lessons (STAT/统计/統計 6.01–6.15) and 60 recordings. The module cover is the first official lesson on the English narration track, `ud3n4q9ul4Y`. `duration` is null. No M06 quiz is attached: this repository names the `STAT-M06-*.yaml` files, and it does not contain verified M06 question text. Visibility was Unlisted at cataloguing on 23 Nov 2026 (Taipei time), not Public. On that date, after being told the 60 recordings were Unlisted and that daily Public starts 24 Nov 2026 around 12:00 PM Hong Kong time, Prof. Ko asked to update this site. The four M06 playlists stay Unlisted and are not catalog entries. This exception does not add M04 T11–T15, M05 T09–T15, or any other unlisted video.

Economics Shorts are public cartoon-style YouTube Shorts from the @ChiuYuKo channel. The catalog groups them by the channel’s public playlist names:

| Topic | Videos |
| --- | ---: |
| Experimental Economics | 18 |
| Game Theory in daily life | 7 |

Micro Cases starts with ACC-01, The last tray of egg tarts, with three landscape 16:9 recordings: English (`F1WY_3jXYQw`), 普通话 (`uetO9tibCEA`), and 廣東話 (`EFakphvV2qE`). They share catalog id `ACC-01`, so they count as one lesson. They are not Economics Shorts and they are not STAT language tracks. Each description is the approved source description, including the link to that language’s case page (`tarts.html`, `zh-cn/tarts.html`, or `zh-hk/tarts.html`) and to https://kochiuyu.github.io/micro-cases/. `duration` is null because a YouTube duration was not verified. Visibility Public was last observed at upload completion on 22 Nov 2026 (Hong Kong time). That observation was not repeated afterward.

Tea Shorts are portrait 9:16 YouTube Shorts from [Tea Companion](https://kochiuyu.github.io/tea-companion/). T01, One plant, six families of tea, is one lesson with three language recordings, not three lessons. They share catalog id `TEA-T01` and topic `T01`. English (`PXyUCfLHOf8`, `tea-en`) uses English on-screen text and https://kochiuyu.github.io/tea-companion/tea-labels.html#type-map. 普通话 (`EZk3qvma1aU`, `tea-cmn`) uses Simplified on-screen text and https://kochiuyu.github.io/tea-companion/zh-hans/tea-labels.html#type-map. 粵語 (`DaQ19k9U6To`, `tea-yue`) uses Hong Kong Traditional on-screen text and https://kochiuyu.github.io/tea-companion/zh-hant-hk/tea-labels.html#type-map. These language ids are not STAT tracks. Each description is the public YouTube `shortDescription` retrieved on 25 Nov 2026, with no trailing newline. `duration` is null. There is no quiz and no playlist.

T02, Is chamomile tea?, is the second Tea Shorts lesson. Its three portrait recordings are English (`0IUvlR4wEeY`, `tea-en`, https://kochiuyu.github.io/tea-companion/tea-basics.html), 普通话 (`7wqlXKwPN5c`, `tea-cmn`, https://kochiuyu.github.io/tea-companion/zh-hans/tea-basics.html), and 粵語 (`XqEDrAEpoKM`, `tea-yue`, https://kochiuyu.github.io/tea-companion/zh-hant-hk/tea-basics.html). They share catalog id `TEA-T02` and topic `T02`. Each description is the owner-verified player text from 26 Nov 2026, with no trailing newline. `oardefault.jpg` is not published for these three ids, so each sets `thumbnail` to `hq720.jpg`. The portrait card crops that 16:9 frame to the center poster. Reported lengths are 35s, 33s, and 35s, and `duration` stays null, as it does for T01. There is no quiz. `EvkN-c9pn2g` and `QztZN6gktzg` are not in this catalog.

T03, Black tea is 紅茶, not 黑茶, is the third Tea Shorts lesson. Its three portrait recordings are English (`SlbhVTvJZiE`, `tea-en`, title `Black tea is 紅茶, not 黑茶`, https://kochiuyu.github.io/tea-companion/tea-labels.html#type-map), 普通话 (`F4K7oFns_ac`, `tea-cmn`, title `红茶不是黑茶`, https://kochiuyu.github.io/tea-companion/zh-hans/tea-labels.html#type-map), and 粵語 (`27uXuCviBz4`, `tea-yue`, title `紅茶不是黑茶`, https://kochiuyu.github.io/tea-companion/zh-hant-hk/tea-labels.html#type-map). They share catalog id `TEA-T03` and topic `T03`. Each description is the public watch-page player text from 26 Nov 2026, with no trailing newline. `oardefault.jpg` is not published for these three ids, so each sets `thumbnail` to `hq720.jpg`. Reported lengths are 26s, 28s, and 29s, and `duration` stays null. There is no quiz.

T04, Is Houjicha black tea?, is the fourth Tea Shorts lesson. Its three portrait recordings are English (`fPrJK_iyzRw`, `tea-en`, title `Is Houjicha black tea?`, https://kochiuyu.github.io/tea-companion/tea-labels.html#japanese-names-you-will-see), 普通话 (`Nfp_ROBqnbU`, `tea-cmn`, title `焙茶是红茶吗？`, https://kochiuyu.github.io/tea-companion/zh-hans/tea-labels.html#常见日文名), and 粵語 (`TwdVAeKZWA4`, `tea-yue`, title `焙茶是紅茶嗎？`, https://kochiuyu.github.io/tea-companion/zh-hant-hk/tea-labels.html#常見日文名). They share catalog id `TEA-T04` and topic `T04`. Each description is the public watch-page text from 28 Nov 2026, with no trailing newline. The watch page truncated the source URLs, so the stored text uses the full URLs from those description link targets. The Cantonese source fragment on the page and in the player is `#常見日文名`. `oardefault.jpg` is not published for these three ids, so each sets `thumbnail` to `hq720.jpg`. Reported lengths are 18s, 16s, and 18s, and `duration` stays null. There is no quiz.

T05, Orange Pekoe is a size word, is the fifth Tea Shorts lesson. Its three portrait recordings are English (`bbhWvGYwE8E`, `tea-en`, title `Orange Pekoe is a size word`, https://kochiuyu.github.io/tea-companion/tea-labels.html#grades), 普通话 (`24BkM_rgxcU`, `tea-cmn`, title `橙白毫是大小等级词`, https://kochiuyu.github.io/tea-companion/zh-hans/tea-labels.html#grades), and 粵語 (`CWaDeud1LPI`, `tea-yue`, title `橙白毫是大小等級詞`, https://kochiuyu.github.io/tea-companion/zh-hant-hk/tea-labels.html#grades). They share catalog id `TEA-T05` and topic `T05`. Each description is the public player-response text from 29 Nov 2026, with no trailing newline. `duration` stays null. Reported lengths are 19s, 17s, and 19s. English `oardefault.jpg` returns 200, and the Mandarin and Cantonese files return 404, so each recording sets `thumbnail` to `hq720.jpg` and the portrait cards share that cover. There is no quiz. `EvkN-c9pn2g` and `QztZN6gktzg` are not in this catalog.

T06, Assam, Earl Grey, and Orange Pekoe are different kinds of words, is the sixth Tea Shorts lesson. Its three portrait recordings are English (`ikVUoSm1cxY`, `tea-en`, title `Assam, Earl Grey, and Orange Pekoe are different kinds of words`, https://kochiuyu.github.io/tea-companion/tea-labels.html#how-to-read-a-tea-label), 普通话 (`yuhJjscVLB0`, `tea-cmn`, title `阿萨姆、伯爵茶、橙白毫是三种不同的词`, https://kochiuyu.github.io/tea-companion/zh-hans/tea-labels.html#怎样读一张茶标签), and 粵語 (`-5BxARc20rY`, `tea-yue`, title `阿薩姆、伯爵茶、橙白毫是三種不同的詞`, https://kochiuyu.github.io/tea-companion/zh-hant-hk/tea-labels.html#怎樣讀一張茶標籤). They share catalog id `TEA-T06` and topic `T06`. Each description is the public player-response text from 30 Nov 2026, with no trailing newline. `oardefault.jpg` and `hq720.jpg` both return 200, so `thumbnail` stays unset and the portrait card uses `oardefault.jpg`. Reported lengths are 37s, 32s, and 35s, and `duration` stays null. There is no quiz. `EvkN-c9pn2g`, `QztZN6gktzg`, `f_ANwlY4r2k`, and `u2FaZG1MGhc` are not in this catalog.

T07, In matcha, you drink the leaf, is the seventh Tea Shorts lesson. Its three portrait recordings are English (`2Y2wDy8XKw8`, `tea-en`, title `In matcha, you drink the leaf`, https://kochiuyu.github.io/tea-companion/tea-labels.html#japanese-names-you-will-see), 普通话 (`nVXjKbugI8U`, `tea-cmn`, title `抹茶是连叶子一起喝的`, https://kochiuyu.github.io/tea-companion/zh-hans/tea-labels.html#常见日文名), and 粵語 (`EMSaGbmz-9Q`, `tea-yue`, title `抹茶是連葉子一起喝的`, https://kochiuyu.github.io/tea-companion/zh-hant-hk/tea-labels.html#常見日文名). They share catalog id `TEA-T07` and topic `T07`. Each description is the public player-response text from 2 Dec 2026, with no trailing newline. English and Mandarin `oardefault.jpg` return 200, and the Cantonese file returns 404, so each recording sets `thumbnail` to `hq720.jpg`. `duration` stays null. There is no quiz. T08 is not in this catalog.

ACC-02, Close the loss-making branch?, is the second Accounting case. Its three landscape recordings are English (`1Qik16ZYE14`), 普通话 (`WjCDkMI3uZc`), and 廣東話 (`LADYnu4OCug`). They share catalog id `ACC-02`. Each description is the approved source description and links that language’s `branch-loss.html` page. `duration` is null because a YouTube duration was not verified. Visibility Public was last observed at upload completion on 23 Nov 2026 (Taipei time): English 10:35, 普通话 10:42:25, and 廣東話 10:52. That observation was not repeated afterward.

ACC-03, Target reached. Returns still coming?, is the third Accounting case. Its three landscape recordings are English (`kc97t9pCO-I`), 普通话 (`heYTMobTncY`), and 廣東話 (`l5ug7pz-ZrM`). They share catalog id `ACC-03`. Each description is the official staged upload text and links that language’s `returns-target.html` page. `duration` is null because a hosted YouTube duration was not verified. Visibility Public was last observed in YouTube Studio on 24 Nov 2026 (Hong Kong time): English 11:42, 普通话 11:52, and 廣東話 published 12:19. That observation was not repeated afterward. The catalog does not record a Studio language setting.

ACC-04, The stock is all there. Is it worth the same?, is the fourth Accounting case. Its three landscape recordings are English (`j1Mqyo9azI0`), 普通话 (`clafASuRNBg`), and 廣東話 (`p98piMHwA8Y`). They share catalog id `ACC-04`. Each description is the official source text, including one trailing newline, and links that language’s `count-and-value.html` page. `duration` is null because a hosted YouTube duration was not verified.

ACC-05, Over budget. Out of control?, is the fifth Accounting case. Its three landscape recordings are English (`KuanXS7qYhg`), 普通话 (`iz9uH4qyyWo`), and 廣東話 (`ZH-VWdEsvjY`). They share catalog id `ACC-05`. Each description is the official source text, including one trailing newline, and links that language’s `over-budget.html` page. `duration` is null. Public status was verified from the owner’s box on 26 Nov 2026.

ACC-06, Paid today. Earned today?, is the sixth Accounting case. Its three landscape recordings are English (`BygMGGkvR68`, https://kochiuyu.github.io/micro-cases/paid-earned.html), 普通话 (`unzfNs99GvQ`, https://kochiuyu.github.io/micro-cases/zh-cn/paid-earned.html), and 廣東話 (`WmUVloqhdR4`, https://kochiuyu.github.io/micro-cases/zh-hk/paid-earned.html). They share catalog id `ACC-06`. Each description is the watch-page description text, including one trailing newline, and links that language’s `paid-earned.html` page. The watch page truncated the case-page URL, so the stored text uses the full URL from that description’s link target. `duration` is null. Reported lengths are 202s, 179s, and 204s. `hq720.jpg` returns 200, so there is no thumbnail override. Public status was reported from the watch-page player response on 27 Nov 2026.

ACC-07, One machine invoice. One asset cost?, is the seventh Accounting case. Its three landscape recordings are English (`836txUdAYk0`, https://kochiuyu.github.io/micro-cases/machine-cost.html), 普通话 (`x0Plb73Qps0`, https://kochiuyu.github.io/micro-cases/zh-cn/machine-cost.html), and 廣東話 (`REG4dYnymhY`, https://kochiuyu.github.io/micro-cases/zh-hk/machine-cost.html). They share catalog id `ACC-07`. Each description is the official description text, including one trailing newline, and links that language’s `machine-cost.html` page. `duration` is null. Reported lengths are 193s, 176s, and 196s. `hq720.jpg` returns 200, so there is no thumbnail override. Public status was reported from the watch-page player response on 30 Nov 2026. `aloL8N9SWKU` is not in this catalog.

ACC-08, A quiet year. Less machine used?, is the eighth Accounting case. Its three landscape recordings are English (`jPho32GIRtU`, https://kochiuyu.github.io/micro-cases/machine-hours.html), 普通话 (`agT5O7_fLvk`, https://kochiuyu.github.io/micro-cases/zh-cn/machine-hours.html), and 廣東話 (`BihWYLiPDtc`, https://kochiuyu.github.io/micro-cases/zh-hk/machine-hours.html). They share catalog id `ACC-08`. Each description is the official description text, including one trailing newline, and links that language’s `machine-hours.html` page. `duration` is null. Reported lengths are 232s, 225s, and 248s. `hq720.jpg` returns 200, so there is no thumbnail override. Public status was reported from the watch-page player response on 30 Nov 2026. `aloL8N9SWKU` is not in this catalog.

ACC-09, Two balances. One payment., is the ninth Accounting case. Its three landscape recordings are English (`_eGzwAtDmj8`, https://kochiuyu.github.io/micro-cases/two-balances-one-payment.html), 普通话 (`37flgQggt_0`, https://kochiuyu.github.io/micro-cases/zh-cn/two-balances-one-payment.html), and 廣東話 (`tGxtwlHpzkM`, https://kochiuyu.github.io/micro-cases/zh-hk/two-balances-one-payment.html). They share catalog id `ACC-09`. Each description is the official description text, including one trailing newline, and links that language’s `two-balances-one-payment.html` page. `duration` is null. `hq720.jpg` returns 200, so there is no thumbnail override. Public status was reported from the watch-page player response on 2 Dec 2026.

ACC-10, Through our till. All our revenue?, is the tenth Accounting case. Its three landscape recordings are English (`RFH0UfoozFg`, https://kochiuyu.github.io/micro-cases/through-our-till.html), 普通话 (`0VzNLUK4gWQ`, https://kochiuyu.github.io/micro-cases/zh-cn/through-our-till.html), and 廣東話 (`klNPdKA18Vk`, https://kochiuyu.github.io/micro-cases/zh-hk/through-our-till.html). They share catalog id `ACC-10`. Each description is the official description text, including one trailing newline, and links that language’s `through-our-till.html` page. `duration` is null. `hq720.jpg` returns 200, so there is no thumbnail override. Public status was reported from ytInitialPlayerResponse on 2 Dec 2026.

ACC-11, Same units. Same overhead?, is the eleventh Accounting case. Its three landscape recordings are English (`F5JKBVSgNik`, https://kochiuyu.github.io/micro-cases/same-units-different-setups.html), 普通话 (`JtYyGW816pM`, https://kochiuyu.github.io/micro-cases/zh-cn/same-units-different-setups.html), and 廣東話 (`fJlIN7cHw9w`, https://kochiuyu.github.io/micro-cases/zh-hk/same-units-different-setups.html). They share catalog id `ACC-11`. Each description is the official description text, including one trailing newline, and links that language’s `same-units-different-setups.html` page. `duration` is null. `hq720.jpg` returns 200, so there is no thumbnail override. Public status was reported from ytInitialPlayerResponse on 3 Dec 2026.

ACC-12, The best margin. Per what?, is the twelfth Accounting case. Its three landscape recordings are English (`dKcS6phCYjk`, https://kochiuyu.github.io/micro-cases/margin-per-minute.html), 普通话 (`e4l72B3pvrM`, https://kochiuyu.github.io/micro-cases/zh-cn/margin-per-minute.html), and 廣東話 (`pooKZR64oYk`, https://kochiuyu.github.io/micro-cases/zh-hk/margin-per-minute.html). They share catalog id `ACC-12`. Each description is the official description text, including one trailing newline, and links that language’s `margin-per-minute.html` page. `duration` is null. `hq720.jpg` returns 200, so there is no thumbnail override. Public status was reported from ytInitialPlayerResponse on 3 Dec 2026.

ACC-13, Cheaper material. A dearer batch?, is the thirteenth Accounting case. Its three landscape recordings are English (`GX6EImJKFg4`, https://kochiuyu.github.io/micro-cases/cheaper-material-dearer-batch.html), 普通话 (`c7c0xpKGmlk`, https://kochiuyu.github.io/micro-cases/zh-cn/cheaper-material-dearer-batch.html), and 廣東話 (`N6u-3Z8e2rI`, https://kochiuyu.github.io/micro-cases/zh-hk/cheaper-material-dearer-batch.html). They share catalog id `ACC-13`. Each description is the official description text, including one trailing newline, and links that language’s `cheaper-material-dearer-batch.html` page. `duration` is null. `hq720.jpg` returns 200, so there is no thumbnail override. Public status was reported from ytInitialPlayerResponse on 4 Dec 2026.

ACC-14, An invoice issued. Cash likely?, is the fourteenth Accounting case. Its three landscape recordings are English (`0hhMFjvS-Gw`, https://kochiuyu.github.io/micro-cases/an-invoice-not-a-receipt.html), 普通话 (`4_Pgoj9pp2w`, https://kochiuyu.github.io/micro-cases/zh-cn/an-invoice-not-a-receipt.html), and 廣東話 (`zZKMWGs-Jjk`, https://kochiuyu.github.io/micro-cases/zh-hk/an-invoice-not-a-receipt.html). They share catalog id `ACC-14`. Each description is the official description text, including one trailing newline, and links that language’s `an-invoice-not-a-receipt.html` page. `duration` is null. `hq720.jpg` returns 200, so there is no thumbnail override. Public status was reported from ytInitialPlayerResponse on 4 Dec 2026.

ACC-15, A profit. Where did the cash go?, is the fifteenth Accounting case. Its three landscape recordings are English (`uo2rHe_bhVA`, https://kochiuyu.github.io/micro-cases/profit-not-cash.html), 普通话 (`aXCDWeyfSLQ`, https://kochiuyu.github.io/micro-cases/zh-cn/profit-not-cash.html), and 廣東話 (`_ayoNtJg4h4`, https://kochiuyu.github.io/micro-cases/zh-hk/profit-not-cash.html). They share catalog id `ACC-15`. Each description is the official description text, including one trailing newline, and links that language’s `profit-not-cash.html` page. `duration` is null. `hq720.jpg` returns 200, so there is no thumbnail override. Public status was reported from ytInitialPlayerResponse on 7 Dec 2026, Hong Kong time.

ACC-16, A small payment. An important correction?, is the sixteenth Accounting case. Its three landscape recordings are English (`rwm7ZNMBrLU`, https://kochiuyu.github.io/micro-cases/small-but-in-the-note.html), 普通话 (`irO-CCyPiVw`, https://kochiuyu.github.io/micro-cases/zh-cn/small-but-in-the-note.html), and 廣東話 (`A9iS3ILI77o`, https://kochiuyu.github.io/micro-cases/zh-hk/small-but-in-the-note.html). They share catalog id `ACC-16`. Each description is the official description text, including one trailing newline, and links that language’s `small-but-in-the-note.html` page. `duration` is null. `hq720.jpg` returns 200, so there is no thumbnail override. Public status was reported from ytInitialPlayerResponse on 7 Dec 2026, Hong Kong time.

ACC-17, Most of the value. Enough of the evidence?, is the seventeenth Accounting case. Its three landscape recordings are English (`PuV-iRdb0o0`, https://kochiuyu.github.io/micro-cases/coverage-is-not-a-population.html), 普通话 (`478QCGxI_xw`, https://kochiuyu.github.io/micro-cases/zh-cn/coverage-is-not-a-population.html), and 廣東話 (`vlQKNFvAwXo`, https://kochiuyu.github.io/micro-cases/zh-hk/coverage-is-not-a-population.html). They share catalog id `ACC-17`. Each description is the official description text, including one trailing newline, and links that language’s `coverage-is-not-a-population.html` page. `duration` is null. `hq720.jpg` returns 200, so there is no thumbnail override. Public status was independently verified from ytInitialPlayerResponse on 9 Dec 2026, Hong Kong time.

ACC-18, Keep the budget. Update the forecast?, is the eighteenth Accounting case. Its three landscape recordings are English (`Ro-2-CrzNls`, https://kochiuyu.github.io/micro-cases/one-target-two-views.html), 普通话 (`dv1N5ei3Enk`, https://kochiuyu.github.io/micro-cases/zh-cn/one-target-two-views.html), and 廣東話 (`alwetlMcdLw`, https://kochiuyu.github.io/micro-cases/zh-hk/one-target-two-views.html). They share catalog id `ACC-18`. Each description is the official description text, including one trailing newline, and links that language’s `one-target-two-views.html` page. The Cantonese description uses the official text, including traditional 董事會紀要. `duration` is null. `hq720.jpg` returns 200, so there is no thumbnail override. Public status was independently verified from ytInitialPlayerResponse on 9 Dec 2026, Hong Kong time.

ACC-19, A lower return. A better investment?, is the nineteenth Accounting case. Its three landscape recordings are English (`SsH2jtuN9x4`, https://kochiuyu.github.io/micro-cases/lower-return-better-investment.html), 普通话 (`BM_7Ds-lNyE`, https://kochiuyu.github.io/micro-cases/zh-cn/lower-return-better-investment.html), and 廣東話 (`qq_oMz8gZF0`, https://kochiuyu.github.io/micro-cases/zh-hk/lower-return-better-investment.html). They share catalog id `ACC-19`. The Mandarin title uses 报酬率. Each description is the official description text, including one trailing newline, and links that language’s `lower-return-better-investment.html` page. `duration` is null. `hq720.jpg` returns 200, so there is no thumbnail override. Public status was independently verified from ytInitialPlayerResponse on 11 Dec 2026, Hong Kong time. Each public description matched the official file except that YouTube omits the file's trailing newline.

ACC-20, An internal price. Two sensible refusals?, is the twentieth Accounting case. Its three landscape recordings are English (`qi3zwiYy-Us`, https://kochiuyu.github.io/micro-cases/internal-price-two-refusals.html), 普通话 (`q6QQJCM4DmE`, https://kochiuyu.github.io/micro-cases/zh-cn/internal-price-two-refusals.html), and 廣東話 (`KZ2yXmrs-Ig`, https://kochiuyu.github.io/micro-cases/zh-hk/internal-price-two-refusals.html). They share catalog id `ACC-20`. Each description is the official description text, including one trailing newline, and links that language’s `internal-price-two-refusals.html` page. `duration` is null. `hq720.jpg` returns 200, so there is no thumbnail override. Public status was independently verified from ytInitialPlayerResponse on the watch page on 11 Dec 2026, Hong Kong time. Each public description matched the official file except that YouTube omits the file's trailing newline. The Cantonese watch page first returned a bot interstitial, then a cookie-jar retry returned the public player response.

ACC-21, Two products. Which cost changes?, is the twenty-first Accounting case. Its three landscape recordings are English (`ip8q6i0XtIw`, https://kochiuyu.github.io/micro-cases/two-products-which-cost-changes.html), 普通话 (`rmPa-WrgLDs`, https://kochiuyu.github.io/micro-cases/zh-cn/two-products-which-cost-changes.html), and 廣東話 (`NfZBeRcRfP4`, https://kochiuyu.github.io/micro-cases/zh-hk/two-products-which-cost-changes.html). They share catalog id `ACC-21`. Each description is the official description text, including one trailing newline, and links that language’s `two-products-which-cost-changes.html` page. `duration` is null. `hq720.jpg` returns 200, so there is no thumbnail override. Public status was independently verified from ytInitialPlayerResponse on 16 Dec 2026. Each public description matched the official file except that YouTube omits the file's trailing newline.

ACC-22, More production. More profit?, is the twenty-second Accounting case. Its three landscape recordings are English (`MEgPMztxxDY`, https://kochiuyu.github.io/micro-cases/more-production-more-profit.html), 普通话 (`f7tKZH6Fqx0`, https://kochiuyu.github.io/micro-cases/zh-cn/more-production-more-profit.html), and 廣東話 (`dc5o05UHSnY`, https://kochiuyu.github.io/micro-cases/zh-hk/more-production-more-profit.html). They share catalog id `ACC-22`. Each description is the official description text, including one trailing newline, and links that language’s `more-production-more-profit.html` page. `duration` is null. `hq720.jpg` returns 200, so there is no thumbnail override. Public status was independently verified from ytInitialPlayerResponse on 16 Dec 2026. Each public description matched the official file except that YouTube omits the file's trailing newline.

ACC-23, On the truck. In whose year-end stock?, is the twenty-third Accounting case. Its three landscape recordings are English (`OUAGeonJy4U`, https://kochiuyu.github.io/micro-cases/on-the-truck-in-whose-stock.html), 普通话 (`mVH0uHq_VKo`, https://kochiuyu.github.io/micro-cases/zh-cn/on-the-truck-in-whose-stock.html), and 廣東話 (`qMtpJ4oH1ys`, https://kochiuyu.github.io/micro-cases/zh-hk/on-the-truck-in-whose-stock.html). They share catalog id `ACC-23`. Each description is the official description text, including one trailing newline, and links that language’s `on-the-truck-in-whose-stock.html` page. `duration` is null. `hq720.jpg` returns 200, so there is no thumbnail override. Public status was independently verified from ytInitialPlayerResponse on 16 Dec 2026. Each public description matched the official file except that YouTube omits the file's trailing newline.

ACC-24, Expected repairs. Already a liability?, is the twenty-fourth Accounting case. Its three landscape recordings are English (`c_wx2W7hQ_4`, https://kochiuyu.github.io/micro-cases/expected-repairs-already-liability.html), 普通话 (`Oh1c62-_PXo`, https://kochiuyu.github.io/micro-cases/zh-cn/expected-repairs-already-liability.html), and 廣東話 (`Ffag2pvjlKg`, https://kochiuyu.github.io/micro-cases/zh-hk/expected-repairs-already-liability.html). They share catalog id `ACC-24`. Each description is the official description text, including one trailing newline, and links that language’s `expected-repairs-already-liability.html` page. `duration` is null. `hq720.jpg` returns 200, so there is no thumbnail override. Public status was independently verified from ytInitialPlayerResponse on 17 Dec 2026. Each public description matched the official file except that YouTube omits the file's trailing newline.

ACC-25, Depreciated on schedule. Still worth carrying?, is the twenty-fifth Accounting case. Its three landscape recordings are English (`xqhd8Xcptds`, https://kochiuyu.github.io/micro-cases/depreciated-schedule-worth-carrying.html), 普通话 (`JsH0kmoZS8A`, https://kochiuyu.github.io/micro-cases/zh-cn/depreciated-schedule-worth-carrying.html), and 廣東話 (`-vgZPkCc3Lw`, https://kochiuyu.github.io/micro-cases/zh-hk/depreciated-schedule-worth-carrying.html). They share catalog id `ACC-25`. Each description is the official description text, including one trailing newline, and links that language’s `depreciated-schedule-worth-carrying.html` page. `duration` is null. `hq720.jpg` returns 200, so there is no thumbnail override. Public status was independently verified from ytInitialPlayerResponse on the watch page on 17 Dec 2026. Each public description matched the official file except that YouTube omits the file's trailing newline. The three recordings are also in the channel public RSS.

ACC-26, A group sale. A group profit?, is the twenty-sixth Accounting case. Its three landscape recordings are English (`mziuQ6xXCNU`, https://kochiuyu.github.io/micro-cases/a-group-sale-a-group-profit.html), 普通话 (`LUvNshhMb8g`, https://kochiuyu.github.io/micro-cases/zh-cn/a-group-sale-a-group-profit.html), and 廣東話 (`b_m0vRIwFRQ`, https://kochiuyu.github.io/micro-cases/zh-hk/a-group-sale-a-group-profit.html). They share catalog id `ACC-26`. Each description is the official description text, including one trailing newline, and links that language’s `a-group-sale-a-group-profit.html` page. `duration` is null. `hq720.jpg` returns 200, so there is no thumbnail override. Public status was independently verified from ytInitialPlayerResponse on the watch page on 18 Dec 2026. The English public description matched the official file except that YouTube omits the file's trailing newline. The three recordings are also in the channel public RSS.

ACC-27, The result improved. Which warning was missed?, is the twenty-seventh Accounting case. Its three landscape recordings are English (`71JHcJ635P8`, https://kochiuyu.github.io/micro-cases/result-improved-warning-missed.html), 普通话 (`JU-xCtxJkg8`, https://kochiuyu.github.io/micro-cases/zh-cn/result-improved-warning-missed.html), and 廣東話 (`GGtpZXm445c`, https://kochiuyu.github.io/micro-cases/zh-hk/result-improved-warning-missed.html). They share catalog id `ACC-27`. Each description is the official description text, including one trailing newline, and links that language’s `result-improved-warning-missed.html` page. `duration` is null. `hq720.jpg` returns 200, so there is no thumbnail override. Public status was independently verified from ytInitialPlayerResponse on the watch page on 18 Dec 2026. The English public description matched the official file except that YouTube omits the file's trailing newline. The three recordings are also in the channel public RSS.

ACC-28, A market price. A design cost gap?, is the twenty-eighth Accounting case. Its three landscape recordings are English (`4uBfaidourg`, https://kochiuyu.github.io/micro-cases/market-price-design-cost-gap.html), 普通话 (`aqistPWBxmg`, https://kochiuyu.github.io/micro-cases/zh-cn/market-price-design-cost-gap.html), and 廣東話 (`B-bPp5p34UI`, https://kochiuyu.github.io/micro-cases/zh-hk/market-price-design-cost-gap.html). They share catalog id `ACC-28`. Each description is the official description text, including one trailing newline, and links that language’s `market-price-design-cost-gap.html` page. `duration` is null. `hq720.jpg` returns 200, so there is no thumbnail override. Public status was independently verified as Public on 21 Dec 2026. Each case page returned HTTP 200.

ACC-29, One package price. Three promises?, is the twenty-ninth Accounting case. Its three landscape recordings are English (`_axLPSvqzCA`, https://kochiuyu.github.io/micro-cases/one-package-three-promises.html), 普通话 (`ZzKJWjofvNk`, https://kochiuyu.github.io/micro-cases/zh-cn/one-package-three-promises.html), and 廣東話 (`rEt5XvPFTpw`, https://kochiuyu.github.io/micro-cases/zh-hk/one-package-three-promises.html). They share catalog id `ACC-29`. Each description is the official description text, including one trailing newline, and links that language’s `one-package-three-promises.html` page. `duration` is null. `hq720.jpg` returns 200, so there is no thumbnail override. Public status was independently verified as Public on 21 Dec 2026. Each case page returned HTTP 200.

ACC-30, A healthier ratio. A healthier business?, is the thirtieth Accounting case. Its three landscape recordings are English (`L3YLtopnBxU`, https://kochiuyu.github.io/micro-cases/ratio-rises-cash-falls.html), 普通话 (`UFyZ7wxUeJc`, https://kochiuyu.github.io/micro-cases/zh-cn/ratio-rises-cash-falls.html), and 廣東話 (`ur_FntUfw1g`, https://kochiuyu.github.io/micro-cases/zh-hk/ratio-rises-cash-falls.html). They share catalog id `ACC-30`. Each description is the official description text, including one trailing newline, and links that language’s `ratio-rises-cash-falls.html` page. `duration` is null. `hq720.jpg` returns 200, so there is no thumbnail override. Public status was independently verified on 22 Dec 2026: playability OK, not private, not unlisted, channel `UC0Amh8UkHvIVxPbxsrEBRMg`. Each case page returned HTTP 200.

ACC-31, Half finished. How many units of work?, is the thirty-first Accounting case. Its three landscape recordings are English (`NoBx6yX3pRc`, https://kochiuyu.github.io/micro-cases/half-finished-units-of-work.html), 普通话 (`ncy6Qk-DzUQ`, https://kochiuyu.github.io/micro-cases/zh-cn/half-finished-units-of-work.html), and 廣東話 (`2saWgrWRCBY`, https://kochiuyu.github.io/micro-cases/zh-hk/half-finished-units-of-work.html). They share catalog id `ACC-31`. Each description is the official description text, including one trailing newline, and links that language’s `half-finished-units-of-work.html` page. `duration` is null. `hq720.jpg` returns 200, so there is no thumbnail override. Public status was independently verified on 22 Dec 2026: playability OK, not private, not unlisted, channel `UC0Amh8UkHvIVxPbxsrEBRMg`. Each case page returned HTTP 200.

ACC-32, Rejects. Which loss belongs in stock?, is the thirty-second Accounting case. Its three landscape recordings are English (`v3rWXHbWZUo`, https://kochiuyu.github.io/micro-cases/rejects-which-loss-belongs-in-stock.html), 普通话 (`zTUvVzlRwgw`, https://kochiuyu.github.io/micro-cases/zh-cn/rejects-which-loss-belongs-in-stock.html), and 廣東話 (`wyYEZzMUBNU`, https://kochiuyu.github.io/micro-cases/zh-hk/rejects-which-loss-belongs-in-stock.html). They share catalog id `ACC-32`. Each description is the official description text, including one trailing newline, and links that language’s `rejects-which-loss-belongs-in-stock.html` page. `duration` is null. `hq720.jpg` returns 200, so there is no thumbnail override. Public status was independently verified on 22 Dec 2026: playability OK, not private, not unlisted, channel `UC0Amh8UkHvIVxPbxsrEBRMg`. Each case page returned HTTP 200.

FIN-01, When the star sits out, is the first Finance case. Its three landscape recordings are English (`GA8-62W4ptQ`), 普通话 (`r8poa-aQMtc`), and 廣東話 (`xqgkTiDSTv4`). They share catalog id `FIN-01` and topic `Finance`. Each description is the official source text, including one trailing newline, and links that language’s `match.html` page. `duration` is null. Public status was verified from the owner’s box at 14:08 Taipei on 25 Nov 2026.

FIN-02, The red minibus bid, is the second Finance case. Its three landscape recordings are English (`VGywQb1zanU`), 普通话 (`EtDwBboVmtI`), and 廣東話 (`PHgat2vIRbc`). They share catalog id `FIN-02` and topic `Finance`. Each description is the official source text, including one trailing newline, and links that language’s `minibus.html` page. `duration` is null. Public status was verified from the owner’s box at 14:08 Taipei on 25 Nov 2026.

FIN-03, The biggest order, the smallest cash balance, is the third Finance case. Its three landscape recordings are English (`OeiP-qAIIDc`), 普通话 (`qOKn14OPQgI`), and 廣東話 (`CNkL1dHjnZo`). They share catalog id `FIN-03`. Each description is the official source text, including one trailing newline, and links that language’s `cash-flow.html` page. `duration` is null. Public status was verified from the owner’s box at 14:18 Taipei on 25 Nov 2026.

FIN-04, The invoice is not the exposure, is the fourth Finance case. Its three landscape recordings are English (`EAcNlzMLh7I`), 普通话 (`v4YfvgdcDAE`), and 廣東話 (`nUgtZfLaoGU`). They share catalog id `FIN-04`. Each description is the official source text, including one trailing newline, and links that language’s `invoice-exposure.html` page. `duration` is null. Public status was verified from the owner’s box at 14:18 Taipei on 25 Nov 2026.

FIN-05, A larger limit. The same gap?, is the fifth Finance case. Its three landscape recordings are English (`Qau-HM-85-E`), 普通话 (`tbI7P8_zoAM`), and 廣東話 (`440x4VRAgz0`). They share catalog id `FIN-05`. Each description is the official source text, including one trailing newline, and links that language’s `same-gap.html` page. `duration` is null. Public status was verified from the owner’s box at 14:18 Taipei on 25 Nov 2026.

FIN-06, Smaller payments. Cheaper loan?, is the sixth Finance case. Its three landscape recordings are English (`kzGc6WQohFg`), 普通话 (`3EOWmBLrDVQ`), and 廣東話 (`2OG1VTp9KSI`). They share catalog id `FIN-06`. Each description is the official source text, including one trailing newline, and links that language’s `smaller-payments.html` page. `duration` is null. Public status was verified from the owner’s box at 15:00 Taipei on 25 Nov 2026.

FIN-07, A discount for paying sooner. Sooner than what?, is the seventh Finance case. Its three landscape recordings are English (`V4QeDVOF-2M`), 普通话 (`8OyobFAT6v0`), and 廣東話 (`aflFEPkATd0`). They share catalog id `FIN-07`. Each description is the official source text, including one trailing newline, and links that language’s `sooner-than-what.html` page. `duration` is null. Public status was verified from the owner’s box at 15:00 Taipei on 25 Nov 2026.

FIN-08, Back sooner. Worth more?, is the eighth Finance case. Its three landscape recordings are English (`QNdl2tdO-lw`), 普通话 (`7eWqEtRlSSs`), and 廣東話 (`C_zTgU6kyys`). They share catalog id `FIN-08`. Each description is the official source text, including one trailing newline, and links that language’s `back-sooner.html` page. `duration` is null. Public status was verified from the owner’s box at 15:00 Taipei on 25 Nov 2026.

FIN-09, One bank. Two kinds of safety., is the ninth Finance case. Its three landscape recordings are English (`oE09NSa8aoA`), 普通话 (`cVfpsOE_0I8`), and 廣東話 (`CYp8xEb9GSE`). They share catalog id `FIN-09`. Each description is the official source text, including one trailing newline, and links that language’s `protected-and-available.html` page. `duration` is null. Public status was verified from the owner’s box at 15:00 Taipei on 25 Nov 2026.

FIN-10, Twenty per cent. Only once?, is the tenth Finance case. Its three landscape recordings are English (`_lcD6lRqFn8`), 普通话 (`Z37KkN1cFEE`), and 廣東話 (`-GfgYAgPkn4`). They share catalog id `FIN-10`. Each description is the official source text, including one trailing newline, and links that language’s `only-once.html` page. `duration` is null. Public status was verified from the owner’s box at 15:00 Taipei on 25 Nov 2026.

`oVODqhnkkPg` is in the Game Theory in daily life group. It is a public Short on the channel and was not in that playlist when the list was checked. `econ-shorts-11` (`3C_-2iME2vk`) has no verified duration, so `duration` is null. Descriptions are null. Watch URLs are `https://www.youtube.com/watch?v=` plus the id, not Shorts URLs and not playlist URLs.

LAE What-is is a separate collection from LAE 101. It has nine topics: What is LAE?, What is the 1,000-metre band?, What is a drone?, What is an SUA?, What is an eVTOL?, What is VLOS?, What is BVLOS?, What is a vertiport?, and What is UTM?. Each topic has five language mixes that are not the four STAT tracks: English, 普通话, 粵語, English narration with bilingual 简体 slides, and English narration with bilingual 繁體 slides. The five T01 watch links were faculty-approved for this public catalog on 20 Nov 2026 and remain Unlisted on YouTube. The five T02 watch links were replaced on 21 Nov 2026 at faculty request and remain Unlisted on YouTube. The 15 T03–T05 watch links were approved for this public catalog on 20 Nov 2026 through the LAE-Concept-Video confirmation and also remain Unlisted on YouTube. These LAE What-is lists, and the 60 STAT M06 recordings catalogued on 23 Nov 2026 while Unlisted, are the unlisted exceptions. That is not permission to add other unlisted or private videos. Descriptions and durations are null. The collection description names CUHK DOTE5891, Business Analysis of Low-Altitude Economy, and links to https://kochiuyu.github.io/lae-companion/ for context.

T06, What is VLOS?, T07, What is BVLOS?, T08, What is a vertiport?, and T09, What is UTM?, are four more LAE What-is lessons. Each has five language recordings: English, 普通话, 粵語, English narration with bilingual 简体 slides, and English narration with bilingual 繁體 slides. They share catalog ids `LAE-WHAT-T06` through `LAE-WHAT-T09`. Each description is the official YouTube description, with no trailing newline, and is the DOTE5891 companion-site blurb. `duration` is null. `hq720.jpg` returns 200, so there is no thumbnail override. Public status was independently verified from ytInitialPlayerResponse on 5 Dec 2026, Hong Kong time. T10 is not in this catalog.

On that date the catalog left out:

- Older DSME2021 lecture recordings
- M04 T11–T15 (not yet public as of 19 Nov 2026, 3:16pm HKT)
- M05 T09–T15 (not yet confirmed public as of 18 Nov 2026, 9:03pm HKT)
- All YouTube playlist URLs
- HeyGen-labeled videos
- Any unlisted or private video, except these LAE What-is watch links that remain Unlisted on YouTube: the 10 faculty-approved T01–T02 links, with the five T02 links replaced on 21 Nov 2026 and still Unlisted (`8Rzd0SHzQuw`, `dImZvXJ9ltE`, `G3mHD9mqMxk`, `k6fljhys-rc`, `fTK-AoG7EWk`, `Ij7FeqTjN1E`, `vtBGxjIddpM`, `bvpwxNdzbgE`, `kpVK0zK8I8M`, `rJThHVak5Zc`) and the 15 T03–T05 links approved for this public catalog on 20 Nov 2026 (`NrxDw-5BJQM`, `CyCK71Weipg`, `w3TSjyx4m44`, `yzU1T_FtXGc`, `ziaNFUJEgXw`, `27Rg3B3_2QE`, `t_-vEnjJgCc`, `CzUMY-dtRO8`, `MBXJwBl3FTs`, `WYmiEXeOvpg`, `25yQjVJoTjc`, `jQZ7PqnW-rU`, `-COmumpSlz4`, `hlfZpcq1oEE`, `ITrs7sD_a_g`), and the 60 STAT M06 recordings catalogued on 23 Nov 2026 while Unlisted, at faculty request. This is not permission to add other unlisted or private videos. Do not restore the retired T02 uploads. M04 T11–T15, M05 T09–T15, and the M06 playlists stay out.
- Seven public campus-walking Shorts that are not economics lessons: `JqQtx1NpGFc`, `ONuqnSEsL64`, `MWxWfH8OO9w`, `Jt63krqjqpA`, `m7s78I9eha8`, `MnkiC51dFNk`, `OZWPxCoQFwo`
- The non-Short Micro Business Case video `Rv665coalu8`
- Five language-mix playlist IDs that appear truncated and were not added: `PLdov2JtNENto`, `PLRfIHgyMKz8c`, `PLLdrdvbXQCiI`, `PLdhLcA4fn-Mc`, `PLTdQoQ9sXSew`

Those limits describe the file as of that date. A later public video, including a topic that was not public yet, can be added by the steps below once its watch URL is verified. Do not invent a YouTube ID, title, description, or duration. If a field is unknown, omit it or set it to `null`.

Catalog `id` values repeat across language tracks for M03–M05. Pages are addressed by `youtube_id`, which is unique. The `source` field is editor provenance and is not shown on the site.

## Descriptions and questions

A video page shows the title and language above the player. Description appears when that recording has a catalog description, and Questions when `catalog/stat-lessons.json` has an official quiz. Empty sections are omitted. LAE 101, Economics Shorts, LAE What-is, and Tea Shorts have no official quiz here. The description wording is unchanged. Official URLs in that text are linked, series lines sit in a quieter block, and list or timestamp lines use list markup. STAT related videos are the other language versions of the same lesson number in the YouTube title. A title that does not contain exactly one lesson number is not grouped. LAE What-is stays grouped by topic.

A description is the description on that YouTube video, copied verbatim and matched by `youtube_id`. The 25 Economics Shorts were read from the public Shorts page. Tea Shorts T01 was read the same way on 25 Nov 2026. The other previously empty descriptions were copied from the official Google Takeout videos CSV, archive `takeout-20261121T101859Z-1-001.zip`. Descriptions already in the catalog, including STAT Modules 3–5, stay as written. A lesson objective is not a substitute. `catalog/youtube-descriptions.json` records the retrieval and is not rendered.

STAT questions come from the public repository [kochiuyu/video-factory](https://github.com/kochiuyu/video-factory), default branch, `lessons/STAT/*.yaml`. This repository does not vendor that source. The quiz file records the commit that was read.

The lesson for a question is the number in the official YouTube title. `STAT 1.11`, `统计 1.11`, and `統計 1.13` select `STAT-M01-T11-*.yaml` and `STAT-M01-T13-*.yaml`. The catalog topic code and the catalog id are not that number. A title without exactly one lesson number, or a number that is not exactly one factory file, gets no quiz.

The narration track selects the quiz language. `en+zh` uses the English quiz. `zh+en` and `zh` use the 简体 quiz. `hk+en` uses the 粵語 quiz. Questions and options are visible. The answer and the explanation stay inside a closed disclosure until the learner opens it.

Regenerate the quiz file with network access to video-factory and YouTube oEmbed, plus PyYAML. Retrieve descriptions from the public YouTube pages:

```bash
python3 scripts/build-stat-lessons.py
python3 scripts/fetch-youtube-descriptions.py
```

## Run and build

Requires Node.js 22 or newer.

```bash
npm ci
npm run dev
```

The dev server uses the same project base path as production: [http://localhost:4321/educational-videos/](http://localhost:4321/educational-videos/).

```bash
npm run check:catalog
npm run build
npm run check:dist
npm run preview
```

`npm run build` checks the allowlist before generating the site. `npm run check:dist` checks that the built pages match the allowlist: one page and one standard embed per video, descriptions and durations only where the file has them, STAT questions only where the derived lesson file has them, and links under `/educational-videos/`.

## Browse, search, and filter

- Collections: `/collections/stat-lessons/`, `/collections/lae-101/`, `/collections/economics-shorts/`, `/collections/lae-what-is/`, `/collections/micro-cases/`, and `/collections/tea-shorts/`
- Tea Shorts topics: `/tea-shorts/t01/`, `/tea-shorts/t02/`, and `/tea-shorts/t03/`
- Micro Cases subjects: `/micro-cases/accounting/` and `/micro-cases/finance/`
- STAT modules: `/stat-lessons/m01/` through `/stat-lessons/m06/`
- STAT topics: `/stat-lessons/m03/t01/`
- Economics Shorts topics: `/economics-shorts/experimental-economics/` and `/economics-shorts/game-theory-in-daily-life/`
- LAE What-is topics: `/lae-what-is/what-is-lae/`, `/lae-what-is/what-is-the-1-000-metre-band/`, `/lae-what-is/what-is-a-drone/`, `/lae-what-is/what-is-an-sua/`, `/lae-what-is/what-is-an-evtol/`, `/lae-what-is/what-is-vlos/`, `/lae-what-is/what-is-bvlos/`, `/lae-what-is/what-is-a-vertiport/`, and `/lae-what-is/what-is-utm/`
- STAT language tracks: `/tracks/en-zh/`, `/tracks/zh-en/`, `/tracks/hk-en/`, `/tracks/zh/`
- Search: `/search/`

Search filters titles, descriptions, catalog IDs, modules, lessons, and language labels in the browser. Collection, module, lesson, and language pages are ordinary links and work without scripts. A STAT lesson is the number in the official YouTube title, such as STAT 1.11. The address `/stat-lessons/m01/t11/` is that lesson. The catalog topic code is not the lesson number, and it is not used to group recordings. A STAT card shows the official YouTube title. Descriptions and questions stay as stored.

## Add a video

There is no backend. Edit the catalog, open a pull request, and let the Pages workflow rebuild.

1. Confirm the video is public (not unlisted or private) and copy its watch URL. Do not add playlist URLs. The unlisted exceptions already listed are the 25 LAE What-is T01–T05 watch links and the 60 STAT M06 recordings. T06–T09 are public. Do not add other unlisted or private videos.
2. Edit `catalog/allowlist.json`.
3. Append one object to `videos` and set `video_count` to the new length of `videos`.
4. Required fields:
   - `id` (string; does not have to be unique across language tracks)
   - `collection` and `collection_slug` (must match a `collections` entry’s name and slug)
   - `topic`
   - `title`
   - `youtube_id` (11 characters; unique)
   - `youtube_url` exactly `https://www.youtube.com/watch?v=` plus that id
5. STAT lessons also need `module` (`M01`), `topic` (`T01`), `language` (an id in `languages`), and `language_label` (that language’s label, copied exactly).
6. Economics Shorts use `collection_slug` `economics-shorts` and a `topic` of `Experimental Economics` or `Game Theory in daily life`. Leave `module`, `language`, and `language_label` null unless a verified value exists. Use the watch URL, not a Shorts URL and not a playlist URL. Copy `duration` when it was verified, and leave it null when it was not. Do not label these Shorts as HeyGen.
7. LAE What-is uses `collection_slug` `lae-what-is`, a topic of `What is LAE?`, `What is the 1,000-metre band?`, `What is a drone?`, `What is an SUA?`, `What is an eVTOL?`, `What is VLOS?`, `What is BVLOS?`, `What is a vertiport?`, or `What is UTM?`, and one of its five language ids (`en`, `cmn`, `yue`, `en-bi-hans`, `en-bi-hant`) with that language’s label copied exactly. Do not file these under LAE 101 or under the four STAT language tracks. Leave `duration` null unless a duration was verified. Use the watch URL, not a playlist URL. If the collection description names the topics, keep those names in topic order so the topic pages stay in that order.
8. Optional: `description`, `duration` (`2:14`), `module_title`, `source`. Use `null` or omit anything you do not have. Leave `duration` null when a YouTube duration was not verified.
9. Micro Cases use `collection_slug` `micro-cases`, a subject topic such as `Accounting` or `Finance`, and one shared catalog id per case. Language ids are `mc-en`, `mc-cmn`, and `mc-yue` with labels `English`, `普通话`, and `廣東話`. Do not file these under the four STAT language tracks. Copy the approved description, including its trailing newline and the localized case page. Do not add a quiz or a duration that was not verified on YouTube. A new subject is a new topic page, such as `/micro-cases/finance/`, from the same template.
10. Tea Shorts use `collection_slug` `tea-shorts`. One topic is one lesson: give every language recording of that topic the same catalog `id` and the same `topic` (`T01`, then `T02` through `T07`). Use language ids `tea-en`, `tea-cmn`, and `tea-yue` with labels `English`, `普通话`, and `粵語`. Do not file these under the four STAT language tracks. Copy the public YouTube description exactly, including whether it has a trailing newline. Leave `duration` null unless a hosted YouTube duration was verified. Do not add a quiz or a playlist URL. Use the watch URL. A later topic does not need a new page template: `/collections/tea-shorts/`, `/tea-shorts/{topic}/`, the homepage tile, and the portrait Shorts layout are generated from the catalog. Leave `thumbnail` unset when `https://i.ytimg.com/vi/{id}/oardefault.jpg` returns 200. When it does not, set `thumbnail` to another i.ytimg filename that does (`hq720.jpg`, `maxresdefault.jpg`, `sddefault.jpg`, or `hqdefault.jpg`). The dist check requests that URL and requires HTTP 200. Do not rely on an img onerror handler: a missing YouTube thumbnail is still an image body. Update `video_count`, the README counts, and the lesson-count checks in the same edit.
11. A new collection or language has to be added to `collections` or `languages` in the same edit. Every collection and language in those arrays must have at least one video.
12. Run `npm run check:catalog` and `npm run build`.
13. Open a pull request to `main`. The workflow builds the site on the pull request. After merge, GitHub Actions deploys it.

The checker rejects duplicate YouTube IDs, playlist URLs, a `youtube_url` that does not match the id, HeyGen-labeled entries, and DSME2021 entries.

## GitHub Pages

Workflow: [`.github/workflows/pages.yml`](.github/workflows/pages.yml).

- Pull requests install, check the catalog, build, and check `dist`.
- A push to `main` does that and deploys with `actions/upload-pages-artifact` and `actions/deploy-pages`.
- The Astro `base` is `/educational-videos`, which is the project-site path for this repository name.
- Built files are the site root. They are not nested in an extra `educational-videos` folder.

**Pages is not fully configured yet.** The workflow is already on `main`, and this repository still has no Pages site. A repository admin still has to choose the source once:

1. Open [Settings → Pages](https://github.com/kochiuyu/educational-videos/settings/pages).
2. Under **Build and deployment**, set **Source** to **GitHub Actions**.
3. Re-run the failed **Deploy to GitHub Pages** job on `main` (Actions → the workflow run → Re-run failed jobs).

Later pushes to `main` deploy without another settings change. This catalog change does not enable or edit Pages settings.

The site is then served at [https://kochiuyu.github.io/educational-videos/](https://kochiuyu.github.io/educational-videos/). If the `github-pages` environment asks for approval, approve that deployment in the Actions run.

## Stack

Original markup and CSS for this catalog. No theme and no starter template.

Built with [Astro](https://astro.build/) 5.18.2, used under the [MIT License](https://github.com/withastro/astro/blob/main/LICENSE). System fonts only. No video media is committed.

## Embed restrictions

The catalog does not say whether YouTube permits embedding. If a player shows that a video cannot be embedded, the page still links to the watch URL. Embed restrictions were not verified for all 539 videos.
