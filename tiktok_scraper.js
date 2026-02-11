const { chromium } = require('playwright');
const fs = require('fs');
const { google } = require('googleapis');

// Proxy configuration
const PROXY = {
    server: 'http://130.180.233.149:7720',
    username: 'udhoesxe',
    password: 'fgbdkvnitzs2'
};

// Google Sheets configuration
const SPREADSHEET_ID = '1xQuTxuWeYo4e4Pv3UHJriIk3ROzm-AMWaSnSZODNOh4';
const SHEET_NAME = 'Sheet1'; // Change if your sheet has a different name

async function saveToGoogleSheets(hashtags) {
    console.log('\n📝 Saving to Google Sheets...');

    try {
        // Read credentials
        const credentials = JSON.parse(fs.readFileSync('credentials.json'));

        // Authenticate
        const auth = new google.auth.GoogleAuth({
            credentials: credentials,
            scopes: ['https://www.googleapis.com/auth/spreadsheets'],
        });

        const sheets = google.sheets({ version: 'v4', auth });

        // Prepare data - only keywords (hashtags), remove # and trim
        const values = hashtags.map(item => [item.hashtag.replace(/^#\s*/, '').trim()]);

        // Append data to column "Keyword" (column A) instead of overwriting
        const response = await sheets.spreadsheets.values.append({
            spreadsheetId: SPREADSHEET_ID,
            range: `${SHEET_NAME}!A2`, // Start from A2 (A1 is header "Keyword")
            valueInputOption: 'RAW',
            insertDataOption: 'INSERT_ROWS',
            resource: {
                values: values,
            },
        });

        console.log(`✅ Saved ${values.length} hashtags to Google Sheets`);
        console.log(`📊 Updated cells: ${response.data.updatedCells}`);
        console.log(`🔗 Spreadsheet: https://docs.google.com/spreadsheets/d/${SPREADSHEET_ID}\n`);

        return response.data;
    } catch (error) {
        console.error('❌ Error saving to Google Sheets:', error.message);
        throw error;
    }
}

async function scrapeTikTokHashtags() {
    console.log('='.repeat(80));
    console.log('TikTok US Hashtags Scraper with Authenticated Proxy');
    console.log('='.repeat(80));
    console.log(`Proxy: 130.180.233.149:7720 (Buffalo, US)`);
    console.log('='.repeat(80) + '\n');

    // Launch browser
    const browser = await chromium.launch({
        headless: false,
        args: ['--disable-blink-features=AutomationControlled']
    });

    // Create context with proxy
    const context = await browser.newContext({
        proxy: PROXY,
        locale: 'en-US',
        timezoneId: 'America/New_York',
        userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36'
    });

    const page = await context.newPage();

    console.log('🌐 Connecting through US proxy...');
    console.log('📍 Opening TikTok Creative Center...\n');

    try {
        await page.goto('https://ads.tiktok.com/business/creativecenter/inspiration/popular/hashtag/pc/en', {
            waitUntil: 'networkidle',
            timeout: 60000
        });
    } catch (e) {
        console.log(`⚠️  Navigation timeout, but continuing...\n`);
        await page.waitForTimeout(3000);
    }

    await page.waitForTimeout(5000);

    // Close popups
    try {
        console.log('Closing popups...');
        const closeButtons = await page.locator('button:has-text("Got it"), [class*="close"]').all();
        for (const btn of closeButtons) {
            try {
                await btn.click({ timeout: 1000 });
                await page.waitForTimeout(500);
            } catch {}
        }
    } catch {}

    // Scroll to find View More button
    console.log('Scrolling to find View More button...');
    for (let i = 0; i < 3; i++) {
        await page.evaluate(() => window.scrollBy(0, 600));
        await page.waitForTimeout(1000);
    }

    // Click View More
    console.log('Looking for \'View More\' button...');
    let clicked = false;

    const selectors = [
        'text="View More"',
        'button:has-text("View More")',
        'a:has-text("View More")'
    ];

    for (const selector of selectors) {
        try {
            const btn = await page.locator(selector).first();
            if (await btn.isVisible()) {
                console.log(`  ✅ Found View More button with selector: ${selector}`);
                await btn.click();
                clicked = true;
                console.log('  ✅ Clicked View More successfully');
                await page.waitForTimeout(5000);

                // Scroll to load more
                console.log('Loading additional hashtags...');
                for (let i = 0; i < 10; i++) {
                    await page.evaluate(() => window.scrollBy(0, 1000));
                    await page.waitForTimeout(1500);
                    console.log(`  Loading... ${(i + 1) * 10}%`);
                }
                break;
            }
        } catch {}
    }

    if (!clicked) {
        console.log('  ⚠️  View More button not clickable, trying scroll-based loading...');
        for (let i = 0; i < 15; i++) {
            await page.evaluate(() => window.scrollBy(0, 800));
            await page.waitForTimeout(2000);
        }
    }

    // Scroll back to top
    await page.evaluate(() => window.scrollTo(0, 0));
    await page.waitForTimeout(2000);

    // Extract hashtag data using page.evaluate (faster)
    console.log('\n📊 Extracting hashtag data...\n');

    const hashtags = await page.evaluate(() => {
        const results = [];
        const seenHashtags = new Set();
        const cards = document.querySelectorAll('[data-testid*="hashtag_item"], [id="hashtagItemContainer"]');

        cards.forEach((card) => {
            try {
                const rankEl = card.querySelector('[class*="rankingIndex"]');
                const titleEl = card.querySelector('[class*="titleText"]');
                const hashtag = titleEl ? titleEl.textContent.trim() : '';

                // Skip if duplicate
                if (seenHashtags.has(hashtag)) {
                    return;
                }

                const postsEl = card.querySelector('[class*="itemValue"]');
                const categoryEl = card.querySelector('[class*="infoContent"] span:last-child');
                const trendEl = card.querySelector('[class*="rising"], [class*="falling"], [class*="keeping"]');

                let trendDirection = '➡️  stable';
                let trendValue = '';

                if (trendEl) {
                    if (trendEl.className.includes('rising')) {
                        trendDirection = '📈 rising';
                        const valueEl = trendEl.querySelector('[class*="valueNum"]');
                        trendValue = valueEl ? valueEl.textContent.trim() : '';
                    } else if (trendEl.className.includes('falling')) {
                        trendDirection = '📉 falling';
                        const valueEl = trendEl.querySelector('[class*="valueNum"]');
                        trendValue = valueEl ? valueEl.textContent.trim() : '';
                    }
                }

                const link = card.getAttribute('href') || '';

                if (hashtag) {
                    seenHashtags.add(hashtag);
                    results.push({
                        rank: parseInt(rankEl ? rankEl.textContent.trim() : '0') || results.length + 1,
                        hashtag: hashtag,
                        posts: postsEl ? postsEl.textContent.trim() : '',
                        category: categoryEl ? categoryEl.textContent.trim() : 'N/A',
                        trend: trendDirection,
                        trend_value: trendValue,
                        link: link ? 'https://ads.tiktok.com' + link : ''
                    });
                }
            } catch (e) {}
        });

        return results.sort((a, b) => a.rank - b.rank);
    });

    // Get region info
    const regionText = await page.locator('h1').textContent().catch(() => 'Unknown');

    // Take screenshot
    await page.screenshot({ path: 'us_hashtags_final.png', fullPage: true });
    console.log('📸 Screenshot saved: us_hashtags_final.png\n');

    // Prepare results
    const results = {
        proxy: '130.180.233.149:7720 (Buffalo, US)',
        region_detected: regionText,
        is_us_data: regionText.includes('United States') || page.url().includes('US'),
        url: page.url(),
        total_hashtags: hashtags.length,
        hashtags: hashtags,
        scraped_at: new Date().toISOString()
    };

    // Save to JSON (backup)
    fs.writeFileSync('us_hashtags_final.json', JSON.stringify(results, null, 2));

    // Display results
    console.log('='.repeat(90));
    console.log(`🌍 Region: ${regionText}`);
    console.log(`🌐 Proxy: Buffalo, United States`);
    console.log(`✅ US Data: ${results.is_us_data ? 'YES' : 'NO (may be showing local data)'}`);
    console.log(`📊 Total hashtags: ${hashtags.length}`);
    console.log('='.repeat(90) + '\n');

    if (hashtags.length > 0) {
        console.log(`${'Rank'.padEnd(6)} ${'Hashtag'.padEnd(40)} ${'Posts'.padEnd(12)} ${'Trend'.padEnd(15)} ${'Category'.padEnd(20)}`);
        console.log('-'.repeat(100));

        hashtags.slice(0, 30).forEach(item => {
            const rank = item.rank.toString().padEnd(6);
            const hashtag = item.hashtag.substring(0, 38).padEnd(40);
            const posts = item.posts.padEnd(12);
            const trend = (item.trend + ' ' + item.trend_value).trim().padEnd(15);
            const category = item.category.substring(0, 18).padEnd(20);
            console.log(`${rank} ${hashtag} ${posts} ${trend} ${category}`);
        });
    }

    console.log('\n' + '='.repeat(90));
    console.log('💾 JSON backup saved to: us_hashtags_final.json');
    console.log('='.repeat(90) + '\n');

    await browser.close();

    // Save to Google Sheets
    await saveToGoogleSheets(hashtags);

    return results;
}

// Run
scrapeTikTokHashtags()
    .then(() => {
        console.log('\n✅ Scraping completed successfully!');
        process.exit(0);
    })
    .catch(err => {
        console.error('❌ Error:', err);
        process.exit(1);
    });
