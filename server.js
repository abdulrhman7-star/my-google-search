import express from 'express';
import cors from 'cors';
import 'dotenv/config';

const app = express();
const PORT = process.env.PORT || 3000;
const SERPAPI_KEY = process.env.SERPAPI_API_KEY;

app.use(cors());
app.use(express.static('public'));

app.get('/api/search', async (req, res) => {
  const query = req.query.q;
  const type = req.query.type || 'web'; // web, images, videos
  
  if (!query) {
    return res.status(400).json({ error: 'يرجى إدخال كلمة بحث' });
  }
  if (!SERPAPI_KEY) {
    return res.status(500).json({ error: 'مفتاح SerpApi مفقود' });
  }

  try {
    let tbmParam = '';
    let numParam = '&num=15'; // عدد النتائج
    
    // تحديد نوع البحث (tbm) حسب الطلب
    if (type === 'images') {
      tbmParam = '&tbm=isch';
    } else if (type === 'videos') {
      tbmParam = '&tbm=vid';
    } else {
      tbmParam = ''; // بحث ويب عادي
    }

    const url = `https://serpapi.com/search.json?engine=google&q=${encodeURIComponent(query)}&api_key=${SERPAPI_KEY}${tbmParam}${numParam}`;
    
    const response = await fetch(url);
    const data = await response.json();

    // نعيد النتائج للمتصفح مع إرسال نوع البحث الحالي
    res.json({
      type: type,
      results: data
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'فشل جلب البيانات من SerpApi' });
  }
});

app.listen(PORT, () => {
  console.log(`🚀 خادم بحث Google (متعدد الوسائط) يعمل على المنفذ ${PORT}`);
});
