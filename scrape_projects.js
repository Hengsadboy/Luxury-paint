const fs = require('fs');
const http = require('https');
const path = require('path');

// Safe HTTP requester with headers to avoid WAF block
function fetchUrl(url) {
  return new Promise((resolve, reject) => {
    const options = {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/115.0.0.0 Safari/537.36',
        'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,image/webp,*/*;q=0.8',
        'Accept-Language': 'en-US,en;q=0.5'
      }
    };
    http.get(url, options, (res) => {
      if (res.statusCode !== 200) {
        return reject(new Error(`Failed to load ${url}, status: ${res.statusCode}`));
      }
      let body = '';
      res.on('data', chunk => body += chunk);
      res.on('end', () => resolve(body));
    }).on('error', reject);
  });
}

// Regex helpers to extract links and pictures
function extractProjectCards(html) {
  const cards = [];
  // WordPress pattern in that theme:
  // <div class="span4"> <a href="PROJECT_URL"> ... <img ... src="COVER_URL"> ... <h4><strong>TITLE</strong></h4>
  const regex = /<div class="span4">[\s\S]*?<a href="([^"]+)">[\s\S]*?<img[^>]+src="([^"]+)"[\s\S]*?<h4[^>]*><strong>([\s\S]*?)<\/strong><\/h4>/g;
  let match;
  while ((match = regex.exec(html)) !== null) {
    cards.push({
      postUrl: match[1],
      coverImage: match[2],
      title: match[3].replace(/<[^>]+>/g, '').trim()
    });
  }
  return cards;
}

function extractDetailGallery(html) {
  const images = [];
  // Extracts <img src="IMAGE_URL" class="image-style">
  const regex = /<img[^>]+src="([^"]+)"[^>]+class="image-style"[^>]*>/g;
  let match;
  while ((match = regex.exec(html)) !== null) {
    images.push(match[1]);
  }
  return images;
}

async function scrapeAll() {
  console.log("Starting luxury-paint.com projects scraper...");
  const allProjects = [];

  // Iterate pages 1 through 11
  for (let page = 1; page <= 11; page++) {
    const pageUrl = page === 1 
      ? 'https://luxury-paint.com/en/projects/' 
      : `https://luxury-paint.com/en/projects/page/${page}/`;
    
    console.log(`\n--- SCRAPING PAGE ${page} (${pageUrl}) ---`);
    try {
      const pageHtml = await fetchUrl(pageUrl);
      const cards = extractProjectCards(pageHtml);
      console.log(`Found ${cards.length} projects on page ${page}`);

      for (let i = 0; i < cards.length; i++) {
        const card = cards[i];
        console.log(`[${i+1}/${cards.length}] Scraping sub-gallery for: "${card.title}"`);
        try {
          // Fetch detailed page
          const detailHtml = await fetchUrl(card.postUrl);
          const subImages = extractDetailGallery(detailHtml);
          
          card.gallery = subImages.length > 0 ? subImages : [card.coverImage];
          console.log(`   -> Extracted ${subImages.length} sub-gallery images`);
        } catch (err) {
          console.error(`   -> Error scraping detail: ${err.message}. Fallback to cover.`);
          card.gallery = [card.coverImage];
        }
        allProjects.push(card);
        // Pause briefly to respect server
        await new Promise(r => setTimeout(r, 400));
      }
    } catch (err) {
      console.error(`Error scraping page ${page}: ${err.message}`);
    }
  }

  // Save to file
  const outputPath = path.join(__dirname, 'public', 'scraped_gallery.json');
  fs.writeFileSync(outputPath, JSON.stringify(allProjects, null, 2), 'utf8');
  console.log(`\n==================================================`);
  console.log(`SUCCESS! Saved ${allProjects.length} projects with multi-galleries to: ${outputPath}`);
  console.log(`==================================================`);
}

scrapeAll();
