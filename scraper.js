/**
 * LinkedIn Profile Scraper Demo
 * 
 * Uses Playwright with injected li_at cookie to scrape LinkedIn profiles
 * with human-like behavior to avoid detection.
 */

import { chromium } from 'playwright';
import fs from 'fs/promises';

// Configuration
const CONFIG = {
  profileUrl: 'https://www.linkedin.com/in/maxime-auburtin',
  cookie: process.env.LINKEDIN_COOKIE || '',
  outputFile: 'profile-data.json',
  viewport: { width: 1920, height: 1080 },
  userAgent: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/121.0.0.0 Safari/537.36',
  delays: {
    min: 2000,
    max: 5000
  }
};

/**
 * Random delay between min and max milliseconds
 */
function randomDelay(min = CONFIG.delays.min, max = CONFIG.delays.max) {
  return new Promise(resolve => {
    const delay = Math.floor(Math.random() * (max - min + 1)) + min;
    setTimeout(resolve, delay);
  });
}

/**
 * Simulate human-like mouse movement
 */
async function humanMouseMove(page) {
  const viewport = page.viewportSize();
  const x = Math.floor(Math.random() * viewport.width);
  const y = Math.floor(Math.random() * viewport.height);
  
  await page.mouse.move(x, y, {
    steps: Math.floor(Math.random() * 10) + 5
  });
}

/**
 * Smooth scroll with human-like behavior
 */
async function smoothScroll(page, targetY) {
  const currentY = await page.evaluate(() => window.scrollY);
  const distance = targetY - currentY;
  const steps = Math.abs(Math.floor(distance / 100)) + 1;
  const stepSize = distance / steps;
  
  for (let i = 0; i < steps; i++) {
    await page.evaluate((scrollAmount) => {
      window.scrollBy(0, scrollAmount);
    }, stepSize + (Math.random() * 20 - 10));
    await randomDelay(100, 300);
  }
}

/**
 * Scroll to bottom of page progressively
 */
async function scrollToLoadAll(page) {
  let previousHeight = 0;
  let currentHeight = await page.evaluate(() => document.body.scrollHeight);
  
  while (previousHeight < currentHeight) {
    previousHeight = currentHeight;
    
    // Scroll in chunks
    const scrollChunks = Math.floor(Math.random() * 3) + 2;
    for (let i = 0; i < scrollChunks; i++) {
      const targetY = (i + 1) * (currentHeight / scrollChunks);
      await smoothScroll(page, targetY);
      await humanMouseMove(page);
      await randomDelay();
    }
    
    // Wait for content to load
    await randomDelay(1000, 2000);
    currentHeight = await page.evaluate(() => document.body.scrollHeight);
  }
  
  // Scroll back to top
  await smoothScroll(page, 0);
  await randomDelay();
}

/**
 * Click "Show more" buttons to expand content
 */
async function expandAllSections(page) {
  const showMoreButtons = await page.$$('button:has-text("voir plus"), button:has-text("Show more"), button:has-text("see more")');
  
  for (const button of showMoreButtons) {
    try {
      if (await button.isVisible()) {
        await humanMouseMove(page);
        await button.click();
        await randomDelay(500, 1500);
      }
    } catch (e) {
      // Button might have disappeared
    }
  }
}

/**
 * Extract profile data from the page
 */
async function extractProfileData(page) {
  return await page.evaluate(() => {
    const getText = (selector) => {
      const el = document.querySelector(selector);
      return el ? el.innerText.trim() : null;
    };
    
    const getTexts = (selector) => {
      return Array.from(document.querySelectorAll(selector))
        .map(el => el.innerText.trim())
        .filter(text => text.length > 0);
    };
    
    // Basic info
    const name = getText('h1.text-heading-xlarge') || getText('h1');
    const title = getText('.text-body-medium.break-words') || getText('div.text-body-medium');
    const location = getText('.text-body-small.inline.t-black--light.break-words');
    
    // About section
    const aboutSection = document.querySelector('#about ~ .display-flex .inline-show-more-text, [data-generated-suggestion-target*="about"] .inline-show-more-text');
    const about = aboutSection ? aboutSection.innerText.trim() : null;
    
    // Experience
    const experiences = [];
    const experienceSection = document.querySelector('#experience');
    if (experienceSection) {
      const expItems = experienceSection.closest('section')?.querySelectorAll('li.artdeco-list__item') || [];
      expItems.forEach(item => {
        const roleTitle = item.querySelector('.t-bold span[aria-hidden="true"]')?.innerText.trim();
        const company = item.querySelector('.t-normal span[aria-hidden="true"]')?.innerText.trim();
        const duration = item.querySelector('.t-black--light span[aria-hidden="true"]')?.innerText.trim();
        const description = item.querySelector('.inline-show-more-text')?.innerText.trim();
        
        if (roleTitle || company) {
          experiences.push({
            title: roleTitle,
            company: company,
            duration: duration,
            description: description
          });
        }
      });
    }
    
    // Education
    const education = [];
    const educationSection = document.querySelector('#education');
    if (educationSection) {
      const eduItems = educationSection.closest('section')?.querySelectorAll('li.artdeco-list__item') || [];
      eduItems.forEach(item => {
        const school = item.querySelector('.t-bold span[aria-hidden="true"]')?.innerText.trim();
        const degree = item.querySelector('.t-normal span[aria-hidden="true"]')?.innerText.trim();
        const years = item.querySelector('.t-black--light span[aria-hidden="true"]')?.innerText.trim();
        
        if (school) {
          education.push({
            school: school,
            degree: degree,
            years: years
          });
        }
      });
    }
    
    // Skills
    const skills = [];
    const skillsSection = document.querySelector('#skills');
    if (skillsSection) {
      const skillItems = skillsSection.closest('section')?.querySelectorAll('li.artdeco-list__item') || [];
      skillItems.forEach(item => {
        const skillName = item.querySelector('.t-bold span[aria-hidden="true"]')?.innerText.trim();
        const endorsements = item.querySelector('.t-black--light span[aria-hidden="true"]')?.innerText.trim();
        
        if (skillName) {
          skills.push({
            name: skillName,
            endorsements: endorsements
          });
        }
      });
    }
    
    // Profile URL
    const profileUrl = window.location.href;
    
    return {
      name,
      title,
      location,
      about,
      experiences,
      education,
      skills,
      profileUrl,
      scrapedAt: new Date().toISOString()
    };
  });
}

/**
 * Main scraper function
 */
async function scrapeLinkedInProfile() {
  if (!CONFIG.cookie) {
    console.error('❌ Error: LINKEDIN_COOKIE environment variable is required');
    console.log('Usage: LINKEDIN_COOKIE="your_li_at_cookie" npm run scrape');
    process.exit(1);
  }
  
  console.log('🚀 Starting LinkedIn Profile Scraper...\n');
  
  const browser = await chromium.launch({
    headless: false, // Non-headless for better detection avoidance
    args: [
      '--disable-blink-features=AutomationControlled',
      '--no-sandbox',
      '--disable-setuid-sandbox',
      '--disable-dev-shm-usage',
      '--disable-accelerated-2d-canvas',
      '--disable-gpu'
    ]
  });
  
  const context = await browser.newContext({
    viewport: CONFIG.viewport,
    userAgent: CONFIG.userAgent,
    locale: 'en-US',
    timezoneId: 'Europe/Paris',
    geolocation: { latitude: 48.8566, longitude: 2.3522 },
    permissions: ['geolocation']
  });
  
  // Remove webdriver property
  await context.addInitScript(() => {
    Object.defineProperty(navigator, 'webdriver', {
      get: () => undefined
    });
  });
  
  // Add LinkedIn authentication cookie
  await context.addCookies([{
    name: 'li_at',
    value: CONFIG.cookie,
    domain: '.linkedin.com',
    path: '/',
    httpOnly: true,
    secure: true,
    sameSite: 'None'
  }]);
  
  const page = await context.newPage();
  
  try {
    console.log(`📄 Navigating to profile: ${CONFIG.profileUrl}`);
    await page.goto(CONFIG.profileUrl, { waitUntil: 'networkidle' });
    
    // Initial delay to simulate reading
    await randomDelay(3000, 5000);
    
    // Check if we're logged in
    const isLoggedIn = await page.$('input[placeholder*="Search"], .global-nav');
    if (!isLoggedIn) {
      throw new Error('Not logged in - cookie may be invalid or expired');
    }
    
    console.log('✅ Successfully authenticated\n');
    
    // Human-like behavior: move mouse, scroll
    await humanMouseMove(page);
    await randomDelay();
    
    console.log('📜 Scrolling to load all content...');
    await scrollToLoadAll(page);
    
    console.log('🔍 Expanding sections...');
    await expandAllSections(page);
    await randomDelay();
    
    console.log('📊 Extracting profile data...\n');
    const profileData = await extractProfileData(page);
    
    // Output results
    console.log('━'.repeat(50));
    console.log('PROFILE DATA');
    console.log('━'.repeat(50));
    console.log(`Name: ${profileData.name}`);
    console.log(`Title: ${profileData.title}`);
    console.log(`Location: ${profileData.location}`);
    console.log(`About: ${profileData.about ? profileData.about.substring(0, 100) + '...' : 'N/A'}`);
    console.log(`Experiences: ${profileData.experiences.length} entries`);
    console.log(`Education: ${profileData.education.length} entries`);
    console.log(`Skills: ${profileData.skills.length} entries`);
    console.log('━'.repeat(50));
    
    // Save to JSON file
    await fs.writeFile(
      CONFIG.outputFile,
      JSON.stringify(profileData, null, 2)
    );
    
    console.log(`\n✅ Profile data saved to ${CONFIG.outputFile}`);
    
    // Final delay before closing
    await randomDelay(2000, 3000);
    
  } catch (error) {
    console.error('❌ Scraping failed:', error.message);
    
    // Take screenshot on error
    await page.screenshot({ path: 'error-screenshot.png' });
    console.log('📸 Error screenshot saved to error-screenshot.png');
    
  } finally {
    await browser.close();
    console.log('\n👋 Browser closed');
  }
}

// Run the scraper
scrapeLinkedInProfile().catch(console.error);
