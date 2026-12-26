# 二手集市

注册用户可以发布出售和求购信息的二手交易网站。纯静态网页，账号、数据和照片放在 Supabase。

- `index.html`、`app.js`：页面
- `backend.js`：读写数据；`config.js` 留空时是预览模式，内容不保存
- `supabase/migrations/`：数据表和权限
- `vendor/`：Supabase 官方浏览器库 2.120.0

## 上线

1. 新建 Supabase 项目，运行 `supabase/migrations/` 里的 SQL。
2. 在 Authentication 设置里决定是否要求邮箱确认。Supabase 自带的发信只能发给项目成员，要求确认就必须先配置自己的 SMTP 邮件服务；不要求确认时，任何人填个邮箱就能注册。
3. 把项目网址和 Publishable key 填进 `config.js`。不要填 Secret key。
4. 把网页放到任意静态托管，例如 GitHub Pages。
5. 注册自己的账号，再在 SQL Editor 里把它设为管理员：

   ```sql
   insert into public.admins select id from auth.users where email = '你的邮箱';
   ```

管理员能看到“被举报”列表，并能删除任何信息。

## 还没有做

- 找回密码（需要先配置邮件服务）
- 站内聊天和付款

## 测试

需要 Playwright、Docker 和 Supabase CLI。`supabase start` 后：

```sh
node test/site.cjs                                  # 预览模式，三种屏幕
SB_URL=… SB_KEY=… node test/site.cjs                # 真实账号流程
SB_URL=… SB_KEY=… DB=… node test/rules.cjs          # 权限
```
