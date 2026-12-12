# Rotblat Lab website: handover

Last updated: 2026-12-12
Owner: Dr. Barak Rotblat (PI). Ask him before publishing anything new about people.

This is the current state of the project. A private copy of this file is in `instructions/HANDOVER-duet.md` on the lab PC; this repository copy is the one to keep up to date. `instructions/HANDOVER.md` (lab PC only, not in Git) is the original build brief from 2026-12-09: use it for history and design intent, but where the two disagree, **this file wins**. `README.md` is the owner-facing how-to; keep it in step with any change you make.

---

## 1. The site in one paragraph

A static Jekyll site for the Rotblat Lab (Department of Life Sciences, Ben-Gurion University of the Negev), built and hosted by GitHub Pages. It is **live at https://rotblatlab.com**, with HTTPS enforced. It replaces the old Wix site (https://barakrotblat.wixsite.com/rotblatlab).

| Item | Value |
|---|---|
| Local folder | `c:\github\lab_website` |
| Repository | https://github.com/RotblatLab/lab_website (a *project* repo, not `RotblatLab.github.io` as the old brief says) |
| Branch / deploy | `main`, Settings → Pages → *Deploy from a branch*, `main`, `/ (root)`. Every push to `main` is live about 1 minute later. |
| Domain | `rotblatlab.com`, registered at **Namecheap** (Domain List → Manage → Advanced DNS) |
| Old address | `rotblatlab.github.io/lab_website/...` redirects (301) to the same path on rotblatlab.com |

## 2. Connecting to GitHub

On the lab PC everything is already connected. No setup is needed.

- The repository is already cloned to `c:\github\lab_website`, with remote `origin` = `https://github.com/RotblatLab/lab_website.git` (HTTPS, not SSH).
- Sign-in uses **Git Credential Manager** (`credential.helper = manager`, the Git for Windows default). The GitHub login for the **RotblatLab** account is stored in Windows Credential Manager, so `git pull` and `git push` work without prompting. Pushes on 2026-12-10 succeeded this way.
- Commits are made as user name `Rotblat Lab` (set in Git config).
- There is no SSH key and no GitHub CLI (`gh`) on this PC. Do not switch the remote to SSH.
- Website settings (Pages, Actions permissions) are changed in the browser at github.com/RotblatLab/lab_website → **Settings**, signed in as RotblatLab.

**If a push asks for a login or fails with an authentication error:** run `git push` from a terminal. Git Credential Manager opens a browser window; sign in to GitHub as **RotblatLab** and authorize it. Never put a password or token into this file, the repository or the remote URL.

**On a different computer:** install Git for Windows (it includes Git Credential Manager), then:
```
git clone https://github.com/RotblatLab/lab_website.git
git config user.name "Rotblat Lab"
git config user.email <the RotblatLab account's email>
```
The first push will open the browser sign-in. For local previews also install Ruby + Devkit, then run `gem install bundler` and `bundle install` (see README). Note that `instructions/` and `materials/` are not on GitHub; copy them over separately if they are needed.

## 3. How to work on it

- **Commit and push straight to `main`.** That is how the whole history was made. Commit messages are one plain-English sentence describing the visible change ("Show the BGU logo in the footer of every page").
- **Build locally before pushing anything that touches templates, front matter or `_config.yml`:**
  ```
  cd c:\github\lab_website
  bundle exec jekyll build        # or: bundle exec jekyll serve → http://localhost:4000/
  ```
  Ruby + Devkit and the gems are already installed on the lab PC. The `github-pages` gem matches GitHub's build. A "faraday-retry" warning is harmless.
- **Quote YAML values that contain a colon followed by a space.** An unquoted `description: Research in the lab: ...` silently breaks the page's front matter, and the page is built **without its layout** (no header, CSS or footer). This happened once; the local build caught it. Check that built pages contain `skip-link`.
- Use `relative_url` / `absolute_url` for every internal link and asset. `baseurl` is now `""`, so paths start at `/`.
- Git prints "LF will be replaced by CRLF" warnings on Windows. They are harmless.
- After pushing, check the build: GitHub → Actions → "pages build and deployment" should be green. Pages caches for up to 10 minutes.

## 4. Where things are

| To change | Edit |
|---|---|
| Team members and alumni | `_data/people.yml` |
| News items | `_data/news.yml` (currently empty: only commented examples) |
| Research text, Home cards, per-area paper lists | `_data/research.yml` |
| Blog posts | `_posts/YYYY-MM-DD-slug.md` (template: `_drafts/example-post.md`) |
| Outreach (podcast, films, essays) | `_data/outreach.yml` |
| Funding / affiliations | `_data/funding.yml`, `_data/affiliations.yml` |
| Home text, "join us" box | `index.html` |
| Contact details | `contact.html` |
| Menu, social links, site title, SEO settings | `_config.yml` |
| Colours and layout | `assets/css/site.css` (accent `#0b6e69`) |
| Page shell | `_layouts/default.html`, `_layouts/post.html`, `_includes/` |
| Publications | nothing: they come from ORCID (section 5) |

Private, never published, kept out of Git by `.gitignore`: `instructions/` (the original brief) and `materials/` (old photos, PI CV). **Do not publish the CV or the old photos.**

## 5. Publications (ORCID)

- `assets/js/orcid.js` fetches ORCID iD `0000-0003-2985-7115` live in the visitor's browser, caches the result for 24 h in localStorage, and renders the Publications page and the Home "latest" list.
- If ORCID fails, the page shows `data/publications-cache.json`. `.github/workflows/refresh-orcid.yml` runs `scripts/refresh_orcid.py` every Monday 03:17 UTC (and on demand through Actions → Refresh ORCID publications → Run workflow), and commits the file only if it changed. The last manual run, on 2026-12-09, succeeded.
- To test the fallback, add `?orcid=fail` to the Publications page address.
- If the ORCID iD ever changes, update it in `_config.yml`, `assets/js/orcid.js` (`ORCID_ID`) and `scripts/refresh_orcid.py`.

## 6. Custom domain and SEO (done 2026-12-10)

**Domain switch (commit 6408891):** `CNAME` file contains `rotblatlab.com`; `_config.yml` has `url: "https://rotblatlab.com"`, `baseurl: ""`. Enforce HTTPS is ticked.

**DNS at Namecheap (do not remove):**
- 4 × A `@` → 185.199.108.153, 185.199.109.153, 185.199.110.153, 185.199.111.153
- CNAME `www` → GitHub Pages
- TXT `@` → `google-site-verification=…` (Search Console)

**SEO (commit ca8c94f):**
- `jekyll-seo-tag` writes the title, description, canonical address, Open Graph / Twitter tags and JSON-LD. `jekyll-sitemap` writes `/sitemap.xml` (12 URLs at the time of writing).
- `robots.txt` allows everything and points to the sitemap.
- Every top-level page has a quoted `description:` in its front matter. **Give new pages one too.** Blog posts use their `excerpt`.
- `assets/img/share-card.png` (1200×630, built from the mito-chaperones scheme) is the default `image` for all pages and posts through `defaults` in `_config.yml`. A post's own `image:` overrides it. `_layouts/post.html` skips displaying the image when it is the share card, so posts without their own image show nothing extra.
- `_config.yml` `social.name` / `social.links` feed the JSON-LD `sameAs`; `twitter.username` is `BarakRotblat`.
- **Google Search Console:** domain property `rotblatlab.com` is verified, and the sitemap was submitted with status *Success*. Check Indexing → Pages over the following weeks.

**Network note:** on the BGU network, scripted `http://` requests (curl) get redirected to `usercheck.bgu.ac.il`, which is the Check Point firewall identifying the client. Browsers on campus load the site normally, and https works from scripts. It is not a block.

## 7. Open items

**For the PI (content only he can supply)**
- [ ] Review the welcome paragraph on Home (`index.html`, `<!-- TODO: PI to review -->`).
- [ ] Mitochondrial chaperones research text (`_data/research.yml`, `todo:` on `mito-chaperones`; a placeholder body is live).
- [ ] Verify alumni spellings, years and current positions; fill the blank `now:` fields (`_data/people.yml`, `team.html` TODO).
- [ ] Shani Gabbay vs Gabai (the file currently uses **Gabbay**, as in the papers).
- [ ] Dana Lash: years.
- [ ] CV PDF → `assets/files/Rotblat_CV.pdf`, then set `cv:` on the PI's entry (the link stays hidden until then).
- [ ] First news items in `_data/news.yml`.

**For the PI (off-site, helps SEO most)**
- [ ] Replace the Wix site's home page with a "We've moved to rotblatlab.com" notice (a free Wix site cannot forward to another domain). Unpublish it after a few months.
- [ ] Point these at rotblatlab.com instead of the Wix site: BGU department/faculty page, ORCID → Websites, Google Scholar homepage, LinkedIn, X, Facebook, the Spotify show, email signatures.
- [ ] Bing Webmaster Tools: import the site from Google Search Console.

**Possible next tasks**
- Watch Search Console for indexing problems; search `site:rotblatlab.com` to see what is indexed.
- Research photos and further blog posts as the PI supplies them.
- Keep `README.md` current. Its "Switching to rotblatlab.com" section now describes a step that is already done and could be shortened to a note.
