import axios from 'axios';
import * as cheerio from 'cheerio';
import { createWriteStream, mkdirSync, existsSync } from 'fs';
import { join } from 'path';

async function downloadComic() {
  const url = 'https://wumo.com/wumo'; 
  const downloadPath = './comics';    

  
  if (!existsSync(downloadPath)) {
    mkdirSync(downloadPath);
  }

  try {
    
    const { data } = await axios.get(url);
    const $ = cheerio.load(data);

    
    const imgElement = $('.box-content img');
    const imgSrc = imgElement.attr('src');
    const imgAlt = imgElement.attr('alt') || 'comic';

    if (!imgSrc) {
      console.log('could not find an image');
      return;
    }

    
    const fullImgUrl = imgSrc.startsWith('http') ? imgSrc : `https://wumo.com${imgSrc}`;

    
    const response = await axios({
      url: fullImgUrl,
      method: 'GET',
      responseType: 'stream',
    });

    const fileName = `${imgAlt.replace(/[^a-z0-9]/gi, '_').toLowerCase()}.jpg`;
    const filePath = join(downloadPath, fileName);

    
    const writer = createWriteStream(filePath);
    response.data.pipe(writer);

    writer.on('finish', () => console.log(`Complete, saved as: ${fileName}`));
    writer.on('error', (err) => console.error('error:', err));

  } catch (error) {
    console.error('error while scrapping:', error);
  }
}


downloadComic();