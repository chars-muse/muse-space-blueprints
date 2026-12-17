# Lovely 地產大亨素材包（獨立文件）

這是 Lovely 地產大亨的原版素材包文件，與主程式藍圖分開維護。主程式建置完成後套用本素材包：圖片與程式碼逐檔抓取、核對 SHA-256 後原樣放入空間。棋子使用本包的 Lovely 人物（lovely-0 至 lovely-8），3D 棋盤、人物與骰子使用本包程式碼。

授權：自製素材（PIL 向量繪製＋圖片生成等角圖集切片去背＋自製 Three.js 棋盤/人物/骰子程式碼），無外部素材檔；Lovely 人物組為非官方粉絲二創、僅供非商業個人使用（CC BY-NC 4.0，見 characters3d.tsx 檔頭聲明）；隨藍圖散布供副本使用，嚴禁商業販售或營利

## 圖片清單（57 檔）

| 檔案 | SHA-256 |
|---|---|
| [images/lovely-0.png.b64](https://raw.githubusercontent.com/chars-muse/muse-space-blueprints/main/monopoly-game/assets/images/lovely-0.png.b64) | `46bb0cfd309885493ededf7f17004a11e6597729cc195a9c23bbc6ab2965ef41` |
| [images/lovely-1.png.b64](https://raw.githubusercontent.com/chars-muse/muse-space-blueprints/main/monopoly-game/assets/images/lovely-1.png.b64) | `59c85ab7d09ca59dea6e8da732f8e708ab3feaea90ed356d660afda80de987ff` |
| [images/lovely-2.png.b64](https://raw.githubusercontent.com/chars-muse/muse-space-blueprints/main/monopoly-game/assets/images/lovely-2.png.b64) | `e58b9c9255d2eb5ff3690814fef33115561f7f20af962c478d8aaa408fa55153` |
| [images/lovely-3.png.b64](https://raw.githubusercontent.com/chars-muse/muse-space-blueprints/main/monopoly-game/assets/images/lovely-3.png.b64) | `4ed66ee5089f9f8f517925724f4fedcd9d635e369e09ca877613dcc0f49cb3e6` |
| [images/lovely-4.png.b64](https://raw.githubusercontent.com/chars-muse/muse-space-blueprints/main/monopoly-game/assets/images/lovely-4.png.b64) | `8b7343e5abe73caaee2fe43007aaa578a43e161e7984a4bb82fabacd617115fe` |
| [images/lovely-5.png.b64](https://raw.githubusercontent.com/chars-muse/muse-space-blueprints/main/monopoly-game/assets/images/lovely-5.png.b64) | `894c32b89296234d9b5a62abdc8f7e9675c524e3a6932fc4f12a1bb3b5f1b56e` |
| [images/lovely-6.png.b64](https://raw.githubusercontent.com/chars-muse/muse-space-blueprints/main/monopoly-game/assets/images/lovely-6.png.b64) | `043d3458034eeb4aa1e88539b3c463b482daf3fc9d1c5ac7effe35b2023d30d5` |
| [images/lovely-7.png.b64](https://raw.githubusercontent.com/chars-muse/muse-space-blueprints/main/monopoly-game/assets/images/lovely-7.png.b64) | `8b82dab06cbc8e01c7c66fa0e50ca99e80393658f53809e10bbbfc107d54dd7f` |
| [images/lovely-8.png.b64](https://raw.githubusercontent.com/chars-muse/muse-space-blueprints/main/monopoly-game/assets/images/lovely-8.png.b64) | `37b7bc0d421bd2e9fbb8a62e87a88be9152312043368f8f1f77713b04220b558` |
| [images/card-chance.png.b64](https://raw.githubusercontent.com/chars-muse/muse-space-blueprints/main/monopoly-game/assets/images/card-chance.png.b64) | `f3e38c76313c4bfefdb4040a19df7e0fd834d8014c69fb9ed8cc62cd6ceb7172` |
| [images/card-fate.png.b64](https://raw.githubusercontent.com/chars-muse/muse-space-blueprints/main/monopoly-game/assets/images/card-fate.png.b64) | `f2f49d1763f30b7acb3bbe61a763d5b0560d5d3badf2ea75d9dd9985cbd4d43d` |
| [images/dice-1.png.b64](https://raw.githubusercontent.com/chars-muse/muse-space-blueprints/main/monopoly-game/assets/images/dice-1.png.b64) | `6f06eea5ce623a0fae551c1be5df8650021290b0f6f46c84e439dfb931876b71` |
| [images/dice-2.png.b64](https://raw.githubusercontent.com/chars-muse/muse-space-blueprints/main/monopoly-game/assets/images/dice-2.png.b64) | `fe5c1316ffe8d0429e8687b7131087d44fc69bd06cbd5d2429b313ae7e45b5e8` |
| [images/dice-3.png.b64](https://raw.githubusercontent.com/chars-muse/muse-space-blueprints/main/monopoly-game/assets/images/dice-3.png.b64) | `f8039e094765666fe1b362dc4db2ccfa82ce823844b6b3951a5aa7ee51f9c2e0` |
| [images/dice-4.png.b64](https://raw.githubusercontent.com/chars-muse/muse-space-blueprints/main/monopoly-game/assets/images/dice-4.png.b64) | `7da210e274355778561d8a22550075758d142e4f3e34c433b1ec8ca4ebae48fa` |
| [images/dice-5.png.b64](https://raw.githubusercontent.com/chars-muse/muse-space-blueprints/main/monopoly-game/assets/images/dice-5.png.b64) | `4f3e73fb28d43b024700f0d43ecc080f98dad600876de7fdd8b60fbb0804f5a0` |
| [images/dice-6.png.b64](https://raw.githubusercontent.com/chars-muse/muse-space-blueprints/main/monopoly-game/assets/images/dice-6.png.b64) | `926e68f15ab56f113791a29ecb903d52c7ac047d532ccdd892819fe18b123e97` |
| [images/hotel.png.b64](https://raw.githubusercontent.com/chars-muse/muse-space-blueprints/main/monopoly-game/assets/images/hotel.png.b64) | `798358fe507e4c5609543cf1311e5e1598dfeb7860141f3f1faf9fb2a8da62cf` |
| [images/house.png.b64](https://raw.githubusercontent.com/chars-muse/muse-space-blueprints/main/monopoly-game/assets/images/house.png.b64) | `57169272ebf39f173c1c38e4182f5697dd0bbe40ed8ed416cd7af07e577ad228` |
| [images/icon-chance.png.b64](https://raw.githubusercontent.com/chars-muse/muse-space-blueprints/main/monopoly-game/assets/images/icon-chance.png.b64) | `1e67f76e1a53c3f0073da084a6bd0ecc3006ea00c115f75510c3cbe597b2716e` |
| [images/icon-electric.png.b64](https://raw.githubusercontent.com/chars-muse/muse-space-blueprints/main/monopoly-game/assets/images/icon-electric.png.b64) | `507465ee960d71234750e921c7a2858b88f7545f0a1b2e5ad717db4050030099` |
| [images/icon-fate.png.b64](https://raw.githubusercontent.com/chars-muse/muse-space-blueprints/main/monopoly-game/assets/images/icon-fate.png.b64) | `33b38f31eecdb6c6cce9a5d5f0d3ee0630d59ffa4f82398ce01321e09e52ae52` |
| [images/icon-gotojail.png.b64](https://raw.githubusercontent.com/chars-muse/muse-space-blueprints/main/monopoly-game/assets/images/icon-gotojail.png.b64) | `e697b244fc052e27d44aed07962d2f751050ae4928287b8ecd100852acc73de2` |
| [images/icon-jail.png.b64](https://raw.githubusercontent.com/chars-muse/muse-space-blueprints/main/monopoly-game/assets/images/icon-jail.png.b64) | `a2031e0e16860103d1f8fdd571edc5405bd051f465cdea58b0a5b4b8e933f216` |
| [images/icon-parking.png.b64](https://raw.githubusercontent.com/chars-muse/muse-space-blueprints/main/monopoly-game/assets/images/icon-parking.png.b64) | `791069df64e3fca6f8347b05f6a3e5eddcb194b92bf34abb485df5d56d489367` |
| [images/icon-property.png.b64](https://raw.githubusercontent.com/chars-muse/muse-space-blueprints/main/monopoly-game/assets/images/icon-property.png.b64) | `74647a2daaf02c936bb3236657103fc77df9b36a8f6d0e236d9a3813fb66fe86` |
| [images/icon-start.png.b64](https://raw.githubusercontent.com/chars-muse/muse-space-blueprints/main/monopoly-game/assets/images/icon-start.png.b64) | `cc0c3af49353b4125d0f1a4014404d456999184bbe02d492dbb8a6b95e790035` |
| [images/icon-station.png.b64](https://raw.githubusercontent.com/chars-muse/muse-space-blueprints/main/monopoly-game/assets/images/icon-station.png.b64) | `884eb771f9af504602a1508e1a0cf9301f9eaae0f877090c4abd2957082d0f75` |
| [images/icon-tax.png.b64](https://raw.githubusercontent.com/chars-muse/muse-space-blueprints/main/monopoly-game/assets/images/icon-tax.png.b64) | `ada329178c3d24464e9cf84b02a39321ec7bea055c8e99ae62634f7822453c89` |
| [images/icon-water.png.b64](https://raw.githubusercontent.com/chars-muse/muse-space-blueprints/main/monopoly-game/assets/images/icon-water.png.b64) | `41ae05936b8265a8c7633d4144b8d7e9aeabb3d886c9591ae9d1b24dccf5f764` |
| [images/iso-castle.png.b64](https://raw.githubusercontent.com/chars-muse/muse-space-blueprints/main/monopoly-game/assets/images/iso-castle.png.b64) | `f7dc2c30845e059658a7b8c9817ac4a9fd84e854208459f0005d8ea57320e34d` |
| [images/iso-cottage-a.png.b64](https://raw.githubusercontent.com/chars-muse/muse-space-blueprints/main/monopoly-game/assets/images/iso-cottage-a.png.b64) | `83b79348cabfa74a9f7ba2cc9975fdf0bf47af080aeb4e3df4faaf4eaa799865` |
| [images/iso-cottage-b.png.b64](https://raw.githubusercontent.com/chars-muse/muse-space-blueprints/main/monopoly-game/assets/images/iso-cottage-b.png.b64) | `838eaa08b360bfdcb9a1afeee71438ac7a37f826275c8195ccb19deddacd05b2` |
| [images/iso-cottage-c.png.b64](https://raw.githubusercontent.com/chars-muse/muse-space-blueprints/main/monopoly-game/assets/images/iso-cottage-c.png.b64) | `b1745f36c8b13bffcb5cbaa95a9ff617bd8da57f5965715041ad05ff67174bb5` |
| [images/iso-cottage-d.png.b64](https://raw.githubusercontent.com/chars-muse/muse-space-blueprints/main/monopoly-game/assets/images/iso-cottage-d.png.b64) | `95ea78fa7d3fc3db6a684a60443164a018b2224d79d2217fc18bba2c080aa048` |
| [images/iso-cottage-e.png.b64](https://raw.githubusercontent.com/chars-muse/muse-space-blueprints/main/monopoly-game/assets/images/iso-cottage-e.png.b64) | `9d3f5392bf9b8aed9ffbbe78b28bf6878f855fd4859ead51ef6533ffac316888` |
| [images/iso-station.png.b64](https://raw.githubusercontent.com/chars-muse/muse-space-blueprints/main/monopoly-game/assets/images/iso-station.png.b64) | `d33a361951a5b48e652cd098a5c5ace20de048c4a5e3d5e1613d6eec308bb011` |
| [images/iso-watermill.png.b64](https://raw.githubusercontent.com/chars-muse/muse-space-blueprints/main/monopoly-game/assets/images/iso-watermill.png.b64) | `a06cf2cc7ac34fd48a1109464e598aa52d691bba52f2fcba94511371ce029034` |
| [images/iso-power.png.b64](https://raw.githubusercontent.com/chars-muse/muse-space-blueprints/main/monopoly-game/assets/images/iso-power.png.b64) | `36a7dc433a31ee838eeebd798abeaf95eb6d0dc685a2308274d5d9f8376344a1` |
| [images/iso-signpost.png.b64](https://raw.githubusercontent.com/chars-muse/muse-space-blueprints/main/monopoly-game/assets/images/iso-signpost.png.b64) | `9d3b0dcd3c5ce4b5da979e336450645847d828df93b4de593d9fc889f3b39396` |
| [images/iso-tent.png.b64](https://raw.githubusercontent.com/chars-muse/muse-space-blueprints/main/monopoly-game/assets/images/iso-tent.png.b64) | `fdd25bb2ccc2e7f1a9a779e1ed7afc24e89b421d72c5b9c5df5ddbde2cf3611d` |
| [images/iso-jail.png.b64](https://raw.githubusercontent.com/chars-muse/muse-space-blueprints/main/monopoly-game/assets/images/iso-jail.png.b64) | `52accfc5896a3c1f85c7d1bc09d084f93aca1e260b9aaac10fea9da111a59a6e` |
| [images/iso-camp.png.b64](https://raw.githubusercontent.com/chars-muse/muse-space-blueprints/main/monopoly-game/assets/images/iso-camp.png.b64) | `dd6c19c8eaa833e93cd9cb1a83f6dffb2d0e32c42fb14a5a4aadc0c196709e63` |
| [images/iso-fountain.png.b64](https://raw.githubusercontent.com/chars-muse/muse-space-blueprints/main/monopoly-game/assets/images/iso-fountain.png.b64) | `6383dc68165b58f3b7c7d01529b5fb0cc548acdf48d6d44c9f440fdea1436dcb` |
| [images/iso-market.png.b64](https://raw.githubusercontent.com/chars-muse/muse-space-blueprints/main/monopoly-game/assets/images/iso-market.png.b64) | `a305518769d31fc29e5a62c1f8f5e6789e06f068b8435ca2d6eb5588af7fb1ac` |
| [images/iso-house.png.b64](https://raw.githubusercontent.com/chars-muse/muse-space-blueprints/main/monopoly-game/assets/images/iso-house.png.b64) | `16e801c3c7c4bda204a99e41b648a47581565507d0aa730a63d330fbad1c1ee8` |
| [images/iso-hotel.png.b64](https://raw.githubusercontent.com/chars-muse/muse-space-blueprints/main/monopoly-game/assets/images/iso-hotel.png.b64) | `8eca186e52bd6aeae5efa9f304ede8d13daad5c40eaf1a2d01edafd822ef7c2a` |
| [images/iso-farm.png.b64](https://raw.githubusercontent.com/chars-muse/muse-space-blueprints/main/monopoly-game/assets/images/iso-farm.png.b64) | `ed4654d1d63af58d300469c73280dc3216f4e901131add14e2ceed5570a54d32` |
| [images/iso-grass.png.b64](https://raw.githubusercontent.com/chars-muse/muse-space-blueprints/main/monopoly-game/assets/images/iso-grass.png.b64) | `4d680dcff52d9f46bc15c377a95c4d9747d0d83a145f72d32baf99075b97970f` |
| [images/iso-path.png.b64](https://raw.githubusercontent.com/chars-muse/muse-space-blueprints/main/monopoly-game/assets/images/iso-path.png.b64) | `53e5a7e3466ad1f622c18754f06ed7930f06e04626a2691e325675dd423b85f0` |
| [images/iso-wheat.png.b64](https://raw.githubusercontent.com/chars-muse/muse-space-blueprints/main/monopoly-game/assets/images/iso-wheat.png.b64) | `af6814ba1411beebe5ddb4028de58a708ca02bcde7183f91598b082d74741955` |
| [images/iso-pines.png.b64](https://raw.githubusercontent.com/chars-muse/muse-space-blueprints/main/monopoly-game/assets/images/iso-pines.png.b64) | `2d66f83633ba81bfb5de8e4b4f8c8ccd9a965863c95858c292d4d53fd4d2bd30` |
| [images/iso-river.png.b64](https://raw.githubusercontent.com/chars-muse/muse-space-blueprints/main/monopoly-game/assets/images/iso-river.png.b64) | `678048beb638477245b2875b1c2fba41b60acf0ae74a9699e21d96576bfaf5a8` |
| [images/iso-plaza.png.b64](https://raw.githubusercontent.com/chars-muse/muse-space-blueprints/main/monopoly-game/assets/images/iso-plaza.png.b64) | `5a554cccac53bffa83fe2a0f52de400f8165209edb455e9f3aab5d15a7458d8e` |
| [images/iso-trees.png.b64](https://raw.githubusercontent.com/chars-muse/muse-space-blueprints/main/monopoly-game/assets/images/iso-trees.png.b64) | `b8f0aedd59e6c060bb161627427574cc5e4f0e1e146913ad5b6c335436458ea2` |
| [images/iso-rocks.png.b64](https://raw.githubusercontent.com/chars-muse/muse-space-blueprints/main/monopoly-game/assets/images/iso-rocks.png.b64) | `0b5e7270ce0873ed83d5a74061a476255b174e037698cf3b22acf242ed33fbf0` |
| [images/iso-bridge.png.b64](https://raw.githubusercontent.com/chars-muse/muse-space-blueprints/main/monopoly-game/assets/images/iso-bridge.png.b64) | `d145202fd4312f403de574a60e523c4a2aa5afc495c7b4f0aeccad742fd72b32` |

## 程式碼清單

| 檔案 | SHA-256 | 用途 |
|---|---|---|
| [code/board3d.tsx](https://raw.githubusercontent.com/chars-muse/muse-space-blueprints/main/monopoly-game/assets/code/board3d.tsx) | `7c118217286f3e1e0c5be6634bf20ec9f5cd5aafe3ad6596da434b95ebc71fd8` | Three.js 真 3D 棋盤渲染模組（場景/格子/建築/鏡頭/overlay 投影），與圖像同屬棋盤素材包；空間直接使用同一份程式碼，介面見藍圖棋盤美術章節 |
| [code/characters3d.tsx](https://raw.githubusercontent.com/chars-muse/muse-space-blueprints/main/monopoly-game/assets/code/characters3d.tsx) | `07a3da90e9796e099d255c6e9fc401e021d90d3213ea7d261ff06f679217c09f` | 棋子人物模組：只保留 Lovely 粉絲版棋子（自製幾何建模程式碼，不含第三方模型檔或官方圖像）；通用棋子已移除（2026-12-16） |
| [code/dice-physics.ts](https://raw.githubusercontent.com/chars-muse/muse-space-blueprints/main/monopoly-game/assets/code/dice-physics.ts) | `3a494f694cbaa68191238cb1290d30016c861d83674347205962cd3c77297590` | 3D 物理骰子模組（cannon-es 真實剛體）：0.4 格寬、拋入角色前方相鄰格、彈跳 2–3 次、對稱預旋轉控點定格與裁判一致、停留後淡出 |

套用方式：圖片檔以 .png.b64 文字鏡像存放，抓取後 base64 解碼為 PNG，解碼後 SHA-256 與表格一致才放入空間對應位置；程式碼檔直接抓取核對雜湊；棋盤畫面使用 board3d 程式碼渲染，棋子使用 characters3d 的 Lovely 人物，骰子使用 dice-physics。套用完成後截圖證明 3D 棋盤與 Lovely 棋子。
