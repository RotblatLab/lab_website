# Rotblat Lab website

The website of the Rotblat Lab, Department of Life Sciences, Ben-Gurion University of the Negev.

- **Live now:** https://rotblatlab.github.io/lab_website/
- **Final address:** https://rotblatlab.com (see [Switching to rotblatlab.com](#switching-to-rotblatlabcom))

The site is built with [Jekyll](https://jekyllrb.com/), which GitHub Pages runs automatically every time you push to `main`. A change is live about a minute after the push. There is no build step for you to run.

## Where things are

| To changeג€¦ | Edit this file |
|---|---|
| Team members and alumni | `_data/people.yml` |
| News items | `_data/news.yml` |
| Research text (Research page and the Home cards) | `_data/research.yml` |
| Blog posts | one file per post in `_posts/` |
| Outreach items (the podcast, films, essays) | `_data/outreach.yml` |
| Home page text, funding, "join us" box | `index.html` |
| Contact details | `contact.html` |
| Menu, social links, site title | `_config.yml` |
| ORCID iD (if it ever changes) | `_config.yml`, `assets/js/orcid.js` (`ORCID_ID`) and `scripts/refresh_orcid.py` |
| Colours and layout | `assets/css/site.css` |
| Publications | nothing - they come from ORCID automatically |

You can edit any of these directly on github.com: open the file, click the pencil icon, edit, then **Commit changes**.

## Common edits

### Add a person
Open `_data/people.yml`, copy an existing block, and change it. Order in the file is the order on the page.

```yaml
- name: New Person
  role: MSc student
  status: current
  years: 2027ג€“
  email: name@post.bgu.ac.il
  photo:                 # empty = initials avatar
  linkedin:              # full URL, or leave empty
  orcid:
  scholar:
  x:
```

### Move someone to alumni
Change `status: current` to `status: alumni`, and add `now:` with their current position. Put their years into `role`, e.g. `role: PhD (2021ג€“2025)`.

### Add a photo
Save it as a square JPG (at least 300 ֳ— 300 px) in `assets/img/team/`, named `firstname-lastname.jpg`, then set `photo: team/firstname-lastname.jpg` for that person.

### Add a news item
Open `_data/news.yml`. Delete the `[]` line the first time, then add:

```yaml
- date: 2026-12-01
  title: New paper in Nature Communications
  text: One or two sentences about it.
  link: https://doi.org/...     # optional
```

The newest three also appear on the Home page.

### Write a blog post
Copy `_drafts/example-post.md` into `_posts/` and name it `YYYY-MM-DD-short-title.md`. Fill in the title, author and excerpt at the top, and write the post in Markdown below the `---` line.

### Add an outreach item
Open `_data/outreach.yml` and copy an existing block. Order in the file is the order on
the page, and the first item is the one shown on the Home page.

```yaml
- kind: Podcast            # short label above the title
  title: Name of the thing
  lang: he                 # only when the title is not in English
  subtitle: What it means in English
  meta: In Hebrew · since 2020
  body: |
    A sentence or two. Leave a blank line between paragraphs.
  links:                   # one or more; a url may also be a path on this site,
    - { text: Listen on Spotify, url: "https://..." }   # e.g. /blog/2018/01/22/nature-jobs.html
```

### Edit research text
Open `_data/research.yml`. Each area has a `summary` (one sentence, used on the Home page) and a `body` (the Research page; leave a blank line between paragraphs). To add a picture, save it in `assets/img/research/` and set `image:` and `image_alt:`.

### Publish the PI's CV
Put the PDF at `assets/files/Rotblat_CV.pdf`, then set `cv: /assets/files/Rotblat_CV.pdf` on the PI's entry in `_data/people.yml`. The link stays hidden until then.

## Publications (ORCID)

The Publications page and the Home page read Barak Rotblat's ORCID record (`0000-0003-2985-7115`) live in the visitor's browser, and keep a copy for 24 hours. To show a new paper, add it to ORCID; the site picks it up automatically.

If ORCID can't be reached, the site shows the backup list in `data/publications-cache.json`, with a note giving its date. A GitHub Action (`.github/workflows/refresh-orcid.yml`) refreshes that file every Monday and commits it only if something changed. To refresh it now: **Actions ג†’ Refresh ORCID publications ג†’ Run workflow**.

To test the fallback, open the Publications page with `?orcid=fail` at the end of the address.

If the Action fails with a permissions error: **Settings ג†’ Actions ג†’ General ג†’ Workflow permissions ג†’ Read and write permissions ג†’ Save**.

## GitHub Pages setup

**Settings ג†’ Pages ג†’ Build and deployment:** Source **Deploy from a branch**, branch **main**, folder **/ (root)**. This is already done.

### Switching to rotblatlab.com
The domain's DNS already points to GitHub Pages. When the site is ready to go public:

1. In `_config.yml` change `url` to `"https://rotblatlab.com"` and `baseurl` to `""`.
2. Create a file named `CNAME` in the repository root containing one line: `rotblatlab.com`
3. Commit and push. Then in **Settings ג†’ Pages**, check that the custom domain shows `rotblatlab.com`, wait for the DNS check to pass, and tick **Enforce HTTPS** (it may take up to an hour to become available).

`www.rotblatlab.com` then redirects to `rotblatlab.com` automatically.

## Preview on your own computer (optional)

Needs Ruby with Devkit from [rubyinstaller.org](https://rubyinstaller.org/) (already installed on the lab PC). In the project folder:

```
gem install bundler
bundle install
bundle exec jekyll serve
```

Open http://localhost:4000/lab_website/ (or http://localhost:4000/ after switching to the custom domain). Edits appear when you refresh the page; changes to `_config.yml` need a restart.

## What is not in this repository
`materials/` (old photos, the CV) and `instructions/` stay on the lab PC only; `.gitignore` keeps them out of GitHub.
