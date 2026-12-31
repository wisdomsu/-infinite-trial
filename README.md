# 轮回空间 · M3.9 综合试玩

[离线试玩](art/checks/trial.html)默认进入连续试炼。启动服务时从选人页切换到「连续试炼」。[平衡与窄屏测试记录](docs/m3-9-review.md)。死亡或通关后可查看逐场战绩和最终构筑。普通场生命 40，精英和 BOSS 生命 120。前七场获胜可三选一或放弃，再查看敌情、换装、使用补给或学习技能，手动出战。战后恢复最大法力的 20%，继承生命和结算后的法力，下一场重置技能冷却和闪躲。运行 `python -B tools/trial_preview.py` 重新导表生成离线版，`python -B tools/check_m3.py` 检查连战。

[项目知识库](docs/README.md) · [开发进度与后续清单](docs/09-progress.md)

Windows 双击 Start.bat，保持窗口打开。需要 Python 3，已验证 3.13.1，依赖随 tools/vendor 附带。启动器优先 py -3，失败时使用 python。也可在根目录执行 python -B tools/main.py。只在 127.0.0.1 的随机端口提供 web 目录。关闭启动窗口停止。

点身份卡的「战前整备」领取试玩物资，再进背包穿戴或学习。点已穿戴栏卸下，遗物随身生效。刷新或配置变化会清空整备。也可直接进入战斗。

选择身份后点击挥拳、闪躲或专属技能，敌人等待本轮首条有效指令后按先手顺序行动。点详情可查看属性和技能。每轮敏捷高者先手，同敏捷开战时随机一次。行动次数为敏捷比向下取整，最少一次。闪躲消耗一次行动，准备时不播动作，仅成功时播放闪避，保留至对方下一次普攻，不叠加。轮末恢复，冷却 N 表示第 R 轮使用后在 R+N 轮可再用，0 可同轮复用。失败后可重开。

## 配表

Excel 或 WPS 打开 excel/m1.xlsx。保留前两行，从第三行起填写数值，不使用公式。保存后监控程序自动转表，配置变化返回选人页。错误见启动窗口，导表失败保留上次配置。Export.bat 可单独导出 web/m1.json，勿手改 JSON。M2 同步读取 excel 下的 skills.xlsx、equipment.xlsx 和 item.xlsx，见[字段说明](docs/08-resources.md#m2)。原模板在 art/rollback/m2-templates。运行 python -B tools/check_m2.py 检查整备及战斗。

- 规则表一行，基准记录初始五维参考值。角色表直接填写最终初值，界面不展示身份差值和转换比例。
- 角色与敌人表填写五维最终初值、两防、每轮两项恢复及技能名。敏捷体质必须为正。敌人首行用于单场测试，L 列 details 为介绍，试炼在 stage.xlsx 的 enemy 列用 | 分隔敌人名称，可用 - 表示无技能。当前三个头像按行顺序对应。
- 修改天生技能请打开 excel/skills.xlsx 第 3～5 行，按 rounds 配冷却，cost 配法力，attackrate 配物攻倍率，speed 配敏捷倍率，heal 配生命恢复比例。m1.xlsx 角色 K 列关联天生技能 ID。敌人仍按名称关联 m1.xlsx 技能页。伤害为物攻×物攻倍率＋敏捷×敏捷倍率－物防，最低 0。恢复比例 0.3 表示最大生命的 30%。冷却单位为轮。当前敌人在可施放时每次行动有 50% 概率使用技能。
- 在 Windows 有 Edge 的环境运行 python -B tools/check_m1.py，用临时副本测试转表、无效配置、选人、详情、攻防、冷却及胜负。改源码后刷新浏览器。


## 动作预览
打开[三角色武器与技能试演](art/checks/arms.html)切换角色、武器、普攻、施法与半速。根目录运行 `tools\\arms-preview.ps1` 更新页面，`python -B tools/check_arms.py` 和 `python -B tools/check_party.py` 检查动作。运行 `python -B tools/check_skills.py` 生成 27 项技能预览。
打开 [战斗动作对比](art/checks/idle.html) 可离线同步对比四个角色的六种动作，点击任一角色放大，支持暂停、半速和拖动时间轴。[动作对照图](art/checks/comparison.png) 可运行 `python -B tools/check_art.py comparison` 重新生成。修改待机代码后从根目录运行 `tools\idle-preview.ps1` 重新生成。

直接打开 tools/poses.html 可对照四个角色的关键姿势。该页是旧版关节预览。当前默认使用 web/art/hd，web/sprites.js 读取透明资源，web/arena.js 控制位移与命中特效。系统开启减少动态效果时跳过动画。

启动网址加 `?art=v1` 可用原分辨率，`?art=legacy` 可切回旧版。查看 [新版美术规范](docs/04-art-v2.md)、[导入清单与回退](docs/08-resources.md#art-v1)。运行 `python -B tools/check_art.py` 可在临时副本检查角色资源。

## M3.9 好友试玩

[公开手机试玩](https://lunhui-trial-h5lab-39.flourishingcorn256.chatgpt.site) 仅连续试炼，无单场测试或免费物资。开发版保留原入口。导表后运行 python -B tools/mobile_release.py 生成 mobile-trial/dist/index.html 和 art/checks/mobile-trial.zip，python -B tools/check_share.py 检查发布包。二维码 art/checks/mobile-qr.png。发布使用独立 mobile-publish 目录，仅同步验证过的 dist/index.html 与托管清单，后续本地改动不会自动上线。微信真机体验待测。

## M4.1 首副本序章（待验收）

本地独立试玩 art/checks/chapter.html。检测棚、急诊楼两条路线决定首战，第二场避重，之后复用 M3 流程。任务、场景、文案暂定。线上好友版未更新。excel/stage.xlsx 的序章页按 id、title、text、choice、next、enemy 组织，每行一个选项，start 入口，fight 目标需填写首战池敌名。web/prologue.js 与 prologue.css 只在序章版本加载。依次运行 python -B tools/main.py --export、python -B tools/mobile_release.py --chapter、python -B tools/check_m4.py。

## M4.2 序章属性选项（待验收）

本地 chapter.html 已更新。序章 G 列 need 留空为无条件，五维键 str、agi、con、spi、int 加半角冒号及正整数，多项空格分隔且同时满足。读取选人初始值，达到门槛即可。每节点至少保留一个无条件选项。当前暂定力量 13 抬护栏、敏捷 15 上车顶、智力 10 调监控，侦察后得知两路敌人特点再选首战。无额外奖励或战斗修正。

## M4.3 灰石市地图（待验收）

M4.3 旧版允许回访，现按 M4.4 单向树执行。后续灾变由移动、场景探索、战斗不同消耗与重大剧情共同推进，不按现实时间。单副本目标 25～40 分钟、8～15 场战斗。具体消耗、阈值待定。

本地 art/checks/chapter.html 首战选奖后进入地图。暂用 10 区 16 条双向道路，每区一场，锁定敌人后可退回地图，战胜后回访无奖励、无恢复。北门首领胜利即结束，当前可走捷径，尚未按目标时长平衡。excel/stage.xlsx 区域页 id/name/x/y/stage/hint 引用试炼模板，道路页 from/to。M3 线上版未改。后续 M4.4 区内场景与事件池、M4.5 单向行程与遭遇剧情、M4.6 NPC 和情报、M4.7 怪物与遭遇、M4.8 任务撤离及结局、M4.9 内容、M4.10 美术和综合验收为建议顺序。


## M4.4 单向探索版（历史版本，已由 M4.5 替代）

本地 art/checks/chapter.html，线上 M3 不变。市立医院为根节点，四条路径各以北门结尾。只允许沿父子方向前进，当前区域内可继续探索，离开不可回头。当前区域和路线图能开背包。进入新区域或搜索时可能立刻战斗，禁止遇敌后再整备。随机事件落定后不重抽，暂离保留候选。探索状态累计至下一场结束。灾变本版取消。

excel/stage.xlsx 道路页 from/to 改为单向，北门复用为各路径终点。场景页 id/region/name/requires，入口编号为区域编号加 Entry。事件页 scene/weight/title/text/a/resultA/b/resultB，a 为自动时直接执行。结果支持指定 item、gear、flag:key、skip、ambush、random:gear/book/relic/state（每次一个类别）。探索状态页 name/stat/delta。web/city-art.js 生成十区 SVG 临时底图，探索和战斗共用。运行 python -B tools/main.py --export、python -B tools/mobile_release.py --chapter、python -B tools/check_m4.py。

## M4.5 北门撤离（待验收）

当前版本不做灾变系统。序章后沿途逐段选择，每段只触发一个事件或战斗，结算即前进，不能留在原地反复搜索。仅选路时整备。战斗事件先展示地点剧情，点击迎战再进入原战斗。试配为首战后 14 段，含首战共 8～15 战。接警窗口可得钥匙并影响后续路线。暂用分段岔路，同段候选通常共享后续路段。新增 stage.xlsx 行程页 step/place/region/action/hint/story，action 为战斗模板数字或场景 ID，旧道路页仅保留历史数据。试玩 art/checks/chapter.html，线上未更新。

## M4.5 修订 · 无限试炼（本地待验收）

art/checks/chapter.html 以探索和战斗为主。暂用末班地铁、038 号与北门调度员串联开场和 14 段路程。序章仅保留智力 10 可选监控，主路无属性门槛。stage.xlsx 行程 G 列 departure 为出发剧情，同段各行填相同文字，显示首行。保留单向分岔后汇合与钥匙选择。web/city-art.js 增加地铁车厢，另有十区共用临时 SVG，同区地点尚无独立插图。
探索显示头像、状态和属性，背包浮层返回原事件，遇敌后锁定整备。非终局胜利在战场弹出奖励，选取或放弃后继续剧情。终局显示结算。没有新增灾变、NPC 系统或改动战斗数值。M4.6 待开发。导出后用 tools/mobile_release.py --chapter 构建，tools/check_m4.py 验证，未发布。

## M4.5 新手引导修订（本地待验收）

仅 chapter.html。stage.xlsx 序章增加敲窗与通话器两段开场，汇合至线路图。桌面按约 9∶19.5 计算内容宽度并限制在 320～460 像素，手机自适应，长内容滚动。加入剧情进场、灯光、转场和弹窗动效，尊重减少动态效果设置。
每局首次我方连动提示实际敏捷和次数。按获胜场数（含遭遇战）前三次分别为装备、技能书、遗物同类三选一，各有用法提示，可放弃。优先可用，第四战起恢复混合池。战利品和探索事件取得装备或书后可立即操作或收起，门槛不足显示原因，满技能位沿用遗忘确认，遗物自动生效。web/prologue.js 管理教学与快捷操作，复用 kit.js，未改战斗数值。tools/check_m4.py 六项与 M1 通过，未更新线上版。

## 灰石市 · 038 号乘客（本地修订，待验收）

art/checks/chapter.html。暂定主线为林岚、小满与三十七名被困乘客。敲窗对应楼顶，电话对应站长室，第 7 段匹配解锁后门。第 11 段转运室取得全车指令。第 13 段冷库单人撤离，广播亭依次判定全车指令、后门、无人应答。四结局均需北门获胜。按行程选项顺序判定，调序须同步 web/prologue.js 与 tools/check_m4.py。未实现通用 NPC 系统。结算覆盖战斗，战绩可展开。
stage.xlsx 灰石市页 key/value 由 tools/stage.py 导出 chapter，章节页面初始化单独应用，不改 M3 平衡。暂定小妹敏捷 13，首战两敌敏捷 7/8。模板生命 48/52/56/128/68/76/154/195。胜利回蓝 8% 加原额外恢复。天生技能耗蓝 13/7/26，104～130 号耗蓝乘 1.45 四舍五入。枪 55% 物攻加 85% 敏捷，刀剑 125% 物攻穿甲 4，魔弹 105% 法攻命中回蓝 3。均由配表覆盖。
桌面宽度随高度约 62% 并限制在 400～565 像素内，窄屏自适应。状态条、线索、图示教学弹窗、装备对比已接入。场景为 city-art.js 临时矢量图，增加雨夜灯光、车辆、引导物件。正式插画待制作。M4 六项和 M1 回归通过，路线测试使用低血量敌人验证流程，实际难度待试玩。未发布。

## 无限试炼空间 · 首次投放（本地试玩，待验收）

对玩家统一称「无限试炼空间」。art/checks/chapter.html 三格动态开场，地铁脱轨、进入空间、接取灰石市试炼，通关回归。空间当前只做任务和单局积分展示，未做持久化、消费及下一世界。stage.xlsx 灰石市页 normalPoints/elitePoints/bossPoints/clearPoints 暂配 10/25/50/100，首领积分计入战斗总计，死亡不带回。剧情及分值均为试配。
序章 ward 可 bypass 绕过，教学按实际胜场。行程 1～13 每段一条明示战斗、另一条事件或线索，未知遭遇可放弃战利品绕行，无钥匙用警局值班室代替武器库。北门必战，旧版 8～15 战不再适用。四结局条件保留。
章节按灰石市页 theme 筛战斗与探索物资，优先未展示候选。当前生化题材 20 装备、16 技能书、10 遗物、4 消耗品。新增 skills.xlsx 131～136，item.xlsx 1131～1136、1212～1218、1303～1304。共用主动技能池 33 项，动作由 skills-fx.js 映射。章节 104～136 蓝耗按原有章节比例换算。线上未更新。

## 《无限试炼》· 身份与首战引导（本地待验收）

游戏名为《无限试炼》，每次回归的地点称「无限试炼空间」。试玩 art/checks/chapter.html 以三页九格动态分镜开场，可翻页或跳过。腕带、林岚呼叫、撤离车冲出隧道、北门遇袭穿插动态画面。web/prologue.js 和 prologue.css 使用 SVG、CSS 与原场景图，支持减少动效。
选人仅呈现立绘、身份和背景，不提前展示数值与技能。暂定大叔回新家、小妹追还零钱包、宅男赴约，文案取自 stage.xlsx 灰石市页 bio_加身份名。首场实际战斗有可跳过的两步模态引导，点击己方详情打开真实面板，关闭后点技能。攻击正常结算，满血治疗仅练习，不扣蓝不占行动。测试版入口及线上好友版未同步选人改版。

## 灰石市 · 医院开场与九种敌人（本地待验收）

两页漫画后选人，038 号在医院救护车醒来。监控录像对应缺耳兔和楼顶，语音留言对应红围巾和站长室。序章无属性要求。第 9 段结束若车尾仍锁定，可按当前力量扳动救护站解锁杆，stage.xlsx 灰石市页 crankStrength 暂定 13。该操作可补救小满支线，主路始终可走。
怪物原稿 art/originals/enemies（含防暴备选），背景 art/originals/city，旧切线和参考图 art/reference。web/art/enemies 以敌人全名命名 768×768 透明 PNG，章节包按名加载，战场镜像、详情正向。当前为共用基础动作，独立分关节动作待制作。预览 art/checks/enemy-art.png，试玩 art/checks/chapter.html。
