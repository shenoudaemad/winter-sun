# winter-sun · شمس الشتاء

**الشمس اللي إنت محتاجها في الشتاء هي نفسها اللي الجدار اللي قصاد شقتك بيمنعها، والشمس اللي مش محتاجها في الصيف هي اللي بيسيبها تدخل.**

**The winter sun you need is the sun the building across your street blocks, and the summer sun you do not need is the sun it lets through.**

جرّبها في ٣٠ ثانية: <https://shenoudaemad.github.io/winter-sun/>

Try it in 30 seconds: <https://shenoudaemad.github.io/winter-sun/?lang=en>

---

## الصور · Screenshots

صور من تشغيل الصفحة نفسها، والرسم البياني محسوب بـ`model.py` من أرقام المشروع.

**١. الصفحة، وضع «وسط البلد» (عربي): الجدار بيسيب ١٪ من شمس الشتاء.**

![winter-sun running, downtown Cairo preset, Arabic UI](assets/winter-sun-live-downtown-ar.png)

**٢. نفس الصفحة، وضع «مدينة جديدة»: نفس الشباك بياخد ٦٣٪.**

![winter-sun running, new-city preset, Arabic UI](assets/winter-sun-live-newcity-ar.png)

**٣. الرسم البياني: ساعات الشمس المباشرة شهريًا، سماء مكشوفة مقابل الشارعين.**

![winter-sun chart: monthly direct sun hours, open sky vs two streets](assets/winter-sun-chart.png)

## المشكلة · The problem

في القاهرة والإسكندرية، الشقة اللي بتطل على شارع ضيق بجدار عالي قصادها بتفقد شمس الشتاء كلها تقريبًا. المشكلة إن الخسارة دي مش بتحصل في الصيف: شمس الصيف عالية، بتعدي من فوق الجدار. النتيجة إن الشقة بتاخد أقل شمس في الوقت اللي هي محتاجاها فيه، وأكتر شمس في الوقت اللي بتتعب فيه منها — وده مش إحساس، ده رقم بيتحسب من هندسة بسيطة.

In Cairo and Alexandria, a flat on a narrow street with a tall building opposite loses almost all of its winter sun. The loss is not shared by summer: the summer sun is high and clears the wall. So the flat gets the least sun when it needs it most and the most when it wants it least. That is not a feeling, it is a number that falls out of plain geometry.

## الموديل · The model

- الشباك بيبص على الشارع في اتجاه معين (azimuth)، والجدار اللي قصاده جدار موازي للواجهة على مسافة معروفة.
- حرف الجدار بيبان من الشباك بزاوية ارتفاع ثابتة: `atan((ارتفاع الجدار − ارتفاع الشباك) ÷ عرض الشارع)`.
- الشمس بتتحسب بمعادلات NOAA المعتادة، والخطأ أقل من عُشر درجة على الارتفاع والاتجاه.
- الشمس بتوصل للشباك لو: فوق الأفق، وقدام الواجهة (±٩٠°)، وأعلى من حرف الجدار.
- الموديل بيمشي السنة كلها بخطوة ١٠ دقايق وبيجمع ساعات الشمس المباشرة اللي بتوصل للشباك، ويقارنها بساعات نفس الشباك لو مفيش جدار خالص.

- The window looks at the street on a given bearing; the building opposite is a wall parallel to the facade at a known distance.
- The wall's top edge sits at a fixed elevation angle from the window: `atan((wall height − window height) ÷ street width)`.
- Sun position uses the standard NOAA equations, accurate to better than a tenth of a degree.
- Sun reaches the glass when it is above the horizon, in front of the facade (within ±90°), and above the wall's top edge.
- The model walks the whole year in ten-minute steps, adds up the hours of direct sun on the glass, and compares them with the same window on the same street with no wall at all.

## أرقام محسوبة · Computed numbers

القاهرة، شباك بيبص جنوب (١٨٠°)، ارتفاع الشباك ٤ م. الجدول: متوسط ساعات الشمس في اليوم، والنسبة من اللي كان ممكن.

Cairo, window facing south (180°), sill at 4 m. Average hours of sun per day, and the share of what was possible.

| الحالة · Case | الشارع · Street | الجدار · Wall | الشتاء · Winter | الصيف · Summer |
| --- | --- | --- | --- | --- |
| وسط البلد · downtown | ١٢ م | ١٨ م | ٠٫١ ساعة (١٪) | ٥٫٦ ساعة (٨٢٪) |
| مدينة جديدة · new city | ٢٨ م | ١٥ م | ٦٫٦ ساعة (٦٣٪) | ٦٫٩ ساعة (١٠٠٪) |
| برج قصادك · tower opposite | ١٠ م | ٤٠ م | ٠٫٠ ساعة (٠٪) | ١٫٥ ساعة (٢١٪) |
| على الناصية · on the corner | ٢٢ م | ١٢ م | ٦٫٣ ساعة (٧٨٪) | ٥٫٩ ساعة (٧٨٪) |
| شقة بحري · north facing | ١٢ م | ١٨ م | ٠٫٠ ساعة (٠٪) | ٠٫١ ساعة (٢٪) |

نفس شباك وسط البلد لو مفيش جدار خالص: ١٠٫٥ ساعة في الشتاء، ٦٫٩ في الصيف. يعني الجدار بياكل ٩٩٪ من شمس الشتاء و١٨٪ بس من شمس الصيف.

The same downtown window with no wall at all: 10.5 h in winter, 6.9 h in summer. The wall eats 99% of the winter sun and only 18% of the summer sun.

## جرّبها · Run it

افتح اللينك فوق، أو نزّل الريبو وافتح `index.html` — مفيش مكتبات ولا مفاتيح ولا إنترنت مطلوب.

```bash
git clone https://github.com/shenoudaemad/winter-sun
cd winter-sun
python3 model.py      # الطاولة اللي فوق من الطرفية
python3 verify.py     # فحوصات الموديل
```

## الفحوصات · What is verified

`verify.py` بيعدّي ٢٢ فحص: زاوية الميل في الانقلابين والاعتدالين، إن شمس الضهر بتبقى ٩٠° ناقص فرق خط العرض عن الميل، إن الشمس جنوب بالضبط وقت الضهر، صيغة زاوية الجدار، إن الشمس اللي تحت حرف الجدار مش بتوصل، إن عمارة أعلى ما بتزوّدش شمس أبدًا، إن ساعات الشباك ما بتعديش ساعات السما المفتوحة، الثبات، والاتجاه.

`verify.py` runs 22 checks: declination at both solstices and the equinox, noon altitude against `90 − |latitude − declination|`, the sun due south at solar noon, the wall-angle formula, blocked sun never counted, a taller wall never adding sun, blocked hours never exceeding open-sky hours, determinism, and orientation.

## الحدود الصادقة · Honest limits

- جدار واحد بس، مستقيم، وارتفاعه واحد على طول الشارع. مفيش بلكونات ولا حدايق ولا عربيات ولا أسطح متدرجة.
- شمس مباشرة بس: السما المضيئة والضوء المنعكس من الجدار مش محسوبين، وده بيزوّد الضوء الحقيقي شوية.
- الأرقام ساعات شمس على الشباك، مش درجة حرارة الغرفة. مفيش موديل حراري ولا حمل تكييف.
- ارتفاعات العمار وعروض الشوارع أمثلة واقعية، مش مسح ميداني لعنوان معيّن.
- مفيش تضاريس ولا غبار ولا زجاج عاكس ولا تظليل من الشارع نفسه.
- الشباك نقطة واحدة على ارتفاع ثابت: مفيش عرض للشباك ولا عمق للغرفة.

- One straight wall of one height along the whole street. No balconies, courtyards, cars or stepped roofs.
- Direct sun only: the bright sky and light bounced off the wall are not counted, which makes the real room a little brighter than the number.
- Sunlight on the glass, not room temperature: there is no thermal model and no cooling load.
- Building heights and street widths are realistic examples, not a survey of one address.
- No terrain, dust, reflective glass or shading from the street itself.
- The window is a single point at a fixed height: no glass width, no room depth.

## الرخصة · Licence

MIT.
