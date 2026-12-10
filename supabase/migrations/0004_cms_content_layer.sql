-- 0004: content layer — banners by placement + every storefront string editable
alter table public.banners add column if not exists placement text not null default 'hero';
alter table public.banners add column if not exists button_label_ar text;
alter table public.banners add column if not exists button_label_en text;

create index if not exists banners_placement_idx on public.banners(placement, sort_order);

-- Only one hero slide is rendered; mark the first banner as the hero.
update public.banners set placement = 'hero'
 where id = (select id from public.banners order by sort_order limit 1);

-- Editorial gallery (3 images mid-page)
insert into public.banners (placement, title_ar, title_en, image_url, sort_order, is_active)
select * from (values
 ('editorial','لمسة دافية','Warm texture','/images/editorial-1.jpg',1,true),
 ('editorial','تفاصيل مصنوعة','Made by hand','/images/editorial-2.jpg',2,true),
 ('editorial','بريق خفيف','A little shine','/images/editorial-3.jpg',3,true)
) as v(placement,title_ar,title_en,image_url,sort_order,is_active)
where not exists (select 1 from public.banners where placement = 'editorial');

-- Full-width collection banners
insert into public.banners (placement, title_ar, title_en, subtitle_ar, subtitle_en, image_url, link_url, button_label_ar, button_label_en, sort_order, is_active)
select * from (values
 ('collection','قطع الموسم','Seasonal essentials','لمسات جديدة تكمّل إطلالتك. ألوان هادية وتفاصيل ناعمة.','Fresh touches to finish your look. Calm tones, soft details.','/images/banner-collection-1.jpg','/shop?sort=newest','استكشفي الكولكشن','Explore collection',1,true),
 ('collection','هدايا ليها معنى','Gifts that mean something','بنغلّفها بشكل يليق بالمناسبة ونكتب كارت باسمك.','Hand-wrapped for the occasion with a card in your name.','/images/shop-the-look.jpg','/collections/gifts','استكشفي الهدايا','Explore gifts',2,true),
 ('collection','قطع ما بتقدمش','Timeless staples','كلاسيك بتفضل معاك مهما اتغير الموسم.','Classics that stay season after season.','/images/cat-gifts.jpg','/collections/home','استكشفي القطع','Explore pieces',3,true)
) as v(placement,title_ar,title_en,subtitle_ar,subtitle_en,image_url,link_url,button_label_ar,button_label_en,sort_order,is_active)
where not exists (select 1 from public.banners where placement = 'collection');

-- Every storefront string. `key` is what the front end asks for.
insert into public.site_settings (key, value_ar, value_en) values
('hero_kicker','كراكيب — صناعة يدوية مصرية','KRAAKIB — Egyptian handmade'),
('hero_title','الحكاية مش في الهدية…','It is not the gift…'),
('hero_title_accent','الحكاية في التفاصيل','it is the details'),
('hero_desc','قطع يدوية بتتعمل واحدة واحدة، بخامات ناعمة وتفاصيل صغيرة تخلّي الهدية تحس إنها ليك إنت بس.','Pieces crafted one by one, with soft materials and small details that make a gift feel made only for you.'),
('hero_cta','تسوقي الكوليكشن','Shop the collection'),
('hero_cta_link','/shop','/shop'),
('hero_secondary_cta','اعرفي حكايتنا','Our story'),
('hero_secondary_link','/about','/about'),
('cat_title','اختاري القسم','Shop by category'),
('cat_subtitle','من الهدايا البسيطة للقطع المميزة — كل حاجة بتتعمل بإيد.','From simple gifts to statement pieces — everything made by hand.'),
('products_title','قطع يدوية لإطلالة مختلفة','Handmade pieces for a different look'),
('products_cta','عرض الكل','View all'),
('look_title','اشتري الديكور كامل','Shop the look'),
('look_subtitle','قطعة واحدة تكمّل التانية — اختاري الديكور اللي على ذوقك في مرة واحدة.','One piece completes the next — build your whole corner in one pass.'),
('look_pieces_label','قطع متكاملة','Pieces linked'),
('look_image','/images/shop-the-look.jpg','/images/shop-the-look.jpg'),
('editorial_title','هادي، جريء، أو في النص — اختاري اللي شبهك.','Quiet, bold, or somewhere in between — wear what feels like you.'),
('new_title','وصل حديثاً','New arrivals'),
('new_subtitle','آخر اللي خرج من الورشة.','Fresh from the studio.'),
('best_title','الأكثر مبيعاً','Best sellers'),
('best_subtitle','الحاجات اللي الكل بيسأل عليها.','The pieces everyone asks about.'),
('story_title','حكاية كراكيب','The KRAAKIB story'),
('story_body','كراكيب بدأت من شغف بسيط بالأشياء المصنوعة باليد. كل قطعة بتمر بين إيدين رحيل قبل ما توصلك، ومفيش قطعتين متشابهين تماماً — عشان كده كل حاجة عندنا ليها شخصية خاصة.','KRAAKIB began with a simple love for handmade things. Every piece passes through Raheel hands before it reaches you, and no two pieces are exactly alike.'),
('story_quote','بحب كل قطعة تطلع من إيدي وكأنها هدية لصاحبتها.','I love when a piece leaves my hands feeling like it was already a gift for someone.'),
('story_author','رحيل — مؤسسة كراكيب','Raheel — founder of KRAAKIB'),
('story_image','/images/editorial-2.jpg','/images/editorial-2.jpg'),
('why_title','ليه كراكيب؟','Why KRAAKIB?'),
('why1_title','صناعة يدوية 100%','100% handmade'),
('why1_body','كل قطعة معمولة يدوياً بحب واهتمام بالتفاصيل.','Every piece is made by hand with attention to detail.'),
('why2_title','تصميمات فريدة','Unique designs'),
('why2_body','مفيش قطعتين متشابهين تماماً.','No two pieces are exactly alike.'),
('why3_title','تغليف هدية','Gift wrapping'),
('why3_body','بنغلّف هداياك بشكل يليق بالمناسبة.','We wrap your gifts to fit the occasion.'),
('why4_title','شحن لكل مصر','Nationwide shipping'),
('why4_body','لجميع المحافظات مع الدفع عند الاستلام.','All governorates, cash on delivery.'),
('testimonials_title','كلام عملائنا','What our customers say'),
('testimonials_subtitle','آراء حقيقية من ناس طلبوا وفرحوا.','Real words from people who ordered.'),
('instagram_title','تابعينا على إنستجرام','Follow us on Instagram'),
('instagram_body','كل يوم جديد وورا الكواليس.','Daily posts and behind the scenes.'),
('instagram_count','6','6'),
('newsletter_title','تابعي الجديد أول واحدة','See new pieces first'),
('newsletter_body','اشتركي ونبعتلك أول ما تنزل قطع جديدة أو عروض.','Subscribe and we will write when new pieces land.'),
('newsletter_note','هنبعتلك بس الجديد، وممكن تلغي في أي وقت.','Only the good stuff, unsubscribe any time.'),
('about_intro','كراكيب علامة يدوية مستقلة، بدأت من حب رحيل للأشياء اللي ليها روح.','KRAAKIB is an independent handmade brand that began with Raheel love for things that carry soul.'),
('about_story','بدأت كراكيب كتجربة صغيرة على السوشيال ميديا، بقطعة أو قطعتين في الشهر. مع الوقت كبر الحب، وبقت كراكيب مساحة لكل حاجة معمولة بإيدين.','KRAAKIB started as a small experiment on social media, a piece or two a month. Over time the love grew into a space for everything made by hand.'),
('about_philosophy','إحنا مؤمنين إن الهدية الحقيقية هي اللي فيها جزء من الشخص اللي عملها.','We believe a real gift holds a part of the person who made it.'),
('about_process1','اختيار الخامة والألوان','Choosing materials and colours'),
('about_process1_body','بنختار خامات آمنة وألوان هادية قريبة من هوية كراكيب.','Safe materials and calm colours that match the KRAAKIB identity.'),
('about_process2','التصنيع اليدوي','Handmade production'),
('about_process2_body','كل قطعة بتتعمل يدوياً من أول الشكل لأدق التفاصيل.','Every piece is made by hand, down to the finest details.'),
('about_process3','التغليف والشحن','Packaging and shipping'),
('about_process3_body','بنغلّف كل طلب بعناية وبنشح لكل محافظات مصر.','Each order is packed with care and shipped across Egypt.'),
('owner_name','رحيل','Raheel'),
('owner_role','مؤسسة كراكيب','Founder of KRAAKIB'),
('owner_bio','بدأت كراكيب لأني بحب أهدي الناس حاجات فيها إحساس. لو عندك مناسبة أو فكرة خاصة كلميني على واتساب.','I started KRAAKIB because I love gifting people things that feel personal. Message me on WhatsApp for anything custom.'),
('owner_image','/images/editorial-1.jpg','/images/editorial-1.jpg'),
('about_image','/images/editorial-2.jpg','/images/editorial-2.jpg'),
('contact_title','اتصلي بنا','Contact us'),
('contact_subtitle','لأي سؤال أو طلب خاص، إحنا موجودين.','For any question or custom order, we are here.'),
('contact_hours','كل يوم من 10 صباحاً إلى 10 مساءً','Every day, 10 AM to 10 PM'),
('policy_shipping','بنشحن لجميع محافظات مصر. مدة التوصيل من 2 إلى 5 أيام عمل حسب المحافظة. رسوم الشحن تتأكد نهائياً على واتساب قبل تأكيد الطلب.','We ship to all Egyptian governorates. Delivery takes 2 to 5 business days. Final shipping fees are confirmed on WhatsApp before the order is accepted.'),
('policy_returns','القطع الجاهزة يمكن استبدالها خلال 3 أيام من الاستلام لو كانت بحالتها الأصلية. القطع المخصصة غير قابلة للاسترجاع إلا لو وصلت تالفة.','Ready-made pieces can be exchanged within 3 days if in original condition. Custom pieces cannot be returned unless they arrive damaged.'),
('policy_privacy','بنجمع بس البيانات اللي بتقدميها على واتساب لإتمام الطلب. مش بنبيع بياناتك ولا بنشاركها، وسلة التسوق بتتخزن على جهازك فقط.','We only collect the details you share on WhatsApp to fulfil your order. We never sell or share your data, and your cart stays on your device.'),
('policy_terms','استخدام الموقع معناه موافقتك إن الأسعار بالجنيه المصري وقابلة للتحديث، وإن الطلب بيعتبر مؤكد بعد موافقة كراكيب على واتساب فقط.','By using this site you agree prices are in EGP and may change, and an order is confirmed only after KRAAKIB accepts it on WhatsApp.'),
('footer_about','كراكيب — منتجات يدوية مصنوعة بحب في مصر.','KRAAKIB — handmade pieces made with love in Egypt.')
on conflict (key) do nothing;
