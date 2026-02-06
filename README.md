# LinkedIn Profile Scraper Demo

A Node.js application that scrapes LinkedIn profiles using Playwright with human-like behavior to avoid detection.

![Node.js](https://img.shields.io/badge/Node.js-18+-green?logo=node.js)
![Playwright](https://img.shields.io/badge/Playwright-1.41+-blue)

## 🎯 Features

- **Authentication via Cookie**: Uses the `li_at` cookie from your browser session
- **Human-like Behavior**:
  - Standard Chrome user-agent (no headless indicators)
  - Desktop viewport (1920x1080)
  - Random delays between actions (2-5 seconds)
  - Progressive smooth scrolling
  - Mouse movement simulation
- **Data Extraction**:
  - Name & headline
  - Location
  - About section
  - Work experience
  - Education
  - Skills
- **JSON Output**: Structured data saved to file

## ⚠️ Important Disclaimer

This tool is for **educational and personal use only**. 

- Scraping LinkedIn may violate their Terms of Service
- Use responsibly and at your own risk
- Never scrape data you don't have permission to access
- Rate limit your requests to avoid account restrictions

## 📦 Installation

### Prerequisites

- Node.js 18 or higher
- The `li_at` cookie from your LinkedIn session (use the [LinkedIn Cookie Extractor](https://github.com/manthis/linkedin-cookie-extractor))

### Setup

```bash
# Clone the repository
git clone https://github.com/manthis/linkedin-scraper-demo.git
cd linkedin-scraper-demo

# Install dependencies
npm install

# Install Playwright browsers
npx playwright install chromium
```

## 🚀 Usage

### 1. Get your LinkedIn cookie

Use the [LinkedIn Cookie Extractor](https://github.com/manthis/linkedin-cookie-extractor) Chrome extension to get your `li_at` cookie.

### 2. Run the scraper

```bash
# Set your cookie and run
LINKEDIN_COOKIE="your_li_at_cookie_here" npm run scrape
```

Or export the cookie first:

```bash
export LINKEDIN_COOKIE="your_li_at_cookie_here"
npm run scrape
```

### 3. View results

The scraped data will be saved to `profile-data.json`:

```json
{
  "name": "Maxime Auburtin",
  "title": "Co-founder & CTO at Example",
  "location": "Paris, France",
  "about": "Building innovative solutions...",
  "experiences": [
    {
      "title": "Co-founder & CTO",
      "company": "Example Company",
      "duration": "2020 - Present",
      "description": "Leading technical teams..."
    }
  ],
  "education": [
    {
      "school": "École Polytechnique",
      "degree": "Master's degree, Computer Science",
      "years": "2015 - 2018"
    }
  ],
  "skills": [
    {
      "name": "JavaScript",
      "endorsements": "99+ endorsements"
    }
  ],
  "profileUrl": "https://www.linkedin.com/in/maxime-auburtin",
  "scrapedAt": "2024-01-15T10:30:00.000Z"
}
```

## 🔧 Configuration

Edit `scraper.js` to customize:

```javascript
const CONFIG = {
  profileUrl: 'https://www.linkedin.com/in/target-profile',
  cookie: process.env.LINKEDIN_COOKIE || '',
  outputFile: 'profile-data.json',
  viewport: { width: 1920, height: 1080 },
  delays: {
    min: 2000,  // Minimum delay between actions (ms)
    max: 5000   // Maximum delay between actions (ms)
  }
};
```

## 🛡️ Anti-Detection Measures

This scraper implements several techniques to appear more human-like:

1. **Non-headless browser**: Uses a visible browser window
2. **Real Chrome user-agent**: No headless/automation indicators
3. **Webdriver property removed**: Navigator.webdriver returns undefined
4. **Random delays**: 2-5 second pauses between actions
5. **Smooth scrolling**: Gradual, chunked scrolling with random variations
6. **Mouse movements**: Simulated mouse cursor movement across the page
7. **Geolocation**: Set to Paris, France timezone

## 📁 Project Structure

```
linkedin-scraper-demo/
├── scraper.js         # Main scraper script
├── package.json       # Dependencies and scripts
├── README.md          # This file
├── profile-data.json  # Output (generated)
└── error-screenshot.png  # Error debug (if needed)
```

## 🐛 Troubleshooting

### "Not logged in" error

- Your `li_at` cookie may have expired
- Get a fresh cookie from the browser extension
- Make sure you're logged into LinkedIn in your browser

### Scraping returns empty data

- LinkedIn may have updated their page structure
- Try increasing delays in CONFIG
- Check if the profile is public/accessible

### Browser doesn't open

```bash
# Reinstall Playwright browsers
npx playwright install chromium
```

## 📄 License

MIT License - Use at your own risk.

## 🔗 Related

- [LinkedIn Cookie Extractor](https://github.com/manthis/linkedin-cookie-extractor) - Chrome extension to get your LinkedIn cookie
