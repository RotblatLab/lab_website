source "https://rubygems.org"

# Same Jekyll version and plugins that GitHub Pages uses.
gem "github-pages", group: :jekyll_plugins

# Needed to run `jekyll serve` on Ruby 3+.
gem "webrick"

# Use the openssl that ships with Ruby (newer versions need compiling on Windows).
gem "openssl", "~> 3.2.0"

# Windows: time zone data and file watching.
platforms :windows do
  gem "tzinfo", ">= 1", "< 3"
  gem "tzinfo-data"
  gem "wdm", ">= 0.1.0"
end
