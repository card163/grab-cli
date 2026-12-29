# GrabFood CLI 原型

需要 Node.js 和 Google Chrome。在项目目录运行 npm ci 安装依赖，npm test 用本地拦截的模拟页面测试，不访问实际商家。

1. 运行 ./grab login my（泰国 th，越南 vn）。在独立 Chrome 窗口登录，设置配送地址，选择已绑定的线上付款方式。登录信息保存在 ~/.grab-cli/ 下，请勿分享。
2. 在同一窗口打开英文版餐厅，复制链接。手动加购一份并进入结账页，不提交。用浏览器检查元素，找到餐厅名、完整购物篮、完整地址、当前支付方式、含全部费用的应付总额各自唯一的 CSS 选择器。记录各元素显示的完整文本，保留换行。清空购物篮后关闭窗口。
3. cp order.example.json order.json 并替换所有示例值和 selectors。limit 使用当地货币主单位 MYR、THB 或 VND。total 元素应只包含币种和金额。options 为依次点击的规格文字。当前只支持一种餐品一份。payment 只填页面显示的已绑定支付方式，切勿填完整卡号或密码。
4. ./grab preview order.json 会真实加购并检查结账页，不提交。运行下一次前先清空购物篮。
5. ./grab pay order.json 会尝试直接提交并扣款，无二次确认。仅在当地条款允许、页面核对无误时使用。每笔订单使用唯一 id。点击前写入 ~/.grab-cli/编号.submitted，结果未知时先到 Grab 查单，切勿换编号重试。

尚未在登录后的真实页面验证。依赖英文按钮文字和单步结账，页面变化、额外确认、验证码或银行验证均可能使流程中断。超时关闭窗口不代表订单取消。订单受理提示无法证明支付已结算。

## 一次设置浏览器定位

运行 `./grab location my 3.1390 101.6869`（吉隆坡示例，先纬度后经度）。地区可选 my、th、vn。再次设置会覆盖该地区的值。使用 `./grab location my clear` 清除本地设置。坐标参数可能留在终端历史中。

login、preview、pay 会按国家读取 ~/.grab-cli/<国家代码>.location.json，仅向 https://food.grab.com 自动授予定位权限。未配置时保留原流程。网站需要主动请求定位才能读取坐标。换地点后请在 login 中重新选择配送地址，并更新订单的 address。清除坐标不会删除 Grab 账户中的地址。

## 根据坐标查找候选配送地址

设置坐标后运行 `./grab address my`（也支持 th、vn）。仅此命令会将该地区保存的经纬度发送至 Photon 公共服务。按需单次查询，避免批量调用。结果为 JSON，candidate 可用于在 Grab 搜索地址，nearby 是附近地标，distanceMeters 为地图点距离，hasHouseNumber 表示是否含门牌。国家不符或距离超过 250 米时停止。

结果未经 Grab 验证，不会覆盖订单或修改账户。请核对地图落点、楼栋、入口和房号，再使用结账页实际显示的地址。数据来自 [Photon](https://photon.komoot.io/) / [© OpenStreetMap contributors](https://www.openstreetmap.org/copyright)。
