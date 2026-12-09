'use strict';

const content = 'content/';
const main = document.querySelector('main');
const farshTelegram = 'https://t.me/Alraasikhatfaarsh';
// Text-only, checked against the cited pages of the supplied Farsh al-A'raf PDF.
// Kept separate from the base files so existing V30 imports can still be read.
const reviewedFarsh = [
  [{"id":"local-araf-7-25-tukhrajun","source":"d533487f725a1c52","reference":"الأعراف · الآية ٢٥","surah":"الأعراف","word":"تخرجون","page":"3","reading":"local-araf-7-25-tukhrajun","guidancePage":"6"},[["تَخْرُجُونَ","فتح التاء وضم الراء","حمزة والكسائي وابن ذكوان ويعقوب وخلف العاشر","بُني الفعل للفاعل وأُسند إلى المخاطبين؛ ويذكر المصدر موافقته لسياق «تحيون» و«تموتون» في الأعراف."],["تُخْرَجُونَ","ضم التاء وفتح الراء","أهل سما وهشام وعاصم وأبو جعفر","بُني الفعل للمفعول؛ لأنهم لا يخرجون حتى يُخرَجوا."]]],
  [{"id":"local-araf-43-11-tukhrajun","source":"d533487f725a1c52","reference":"الزخرف · الآية ١١","surah":"الزخرف","word":"تخرجون","page":"4","reading":"local-araf-43-11-tukhrajun","guidancePage":"6"},[["تَخْرُجُونَ","فتح التاء وضم الراء","حمزة والكسائي وابن ذكوان وخلف العاشر","بُني الفعل للفاعل وأُسند إلى المخاطبين؛ ويذكر المصدر موافقته لسياق «تحيون» و«تموتون» في الأعراف."],["تُخْرَجُونَ","ضم التاء وفتح الراء","أهل سما وهشام وعاصم ويعقوب وأبو جعفر","بُني الفعل للمفعول؛ لأنهم لا يخرجون حتى يُخرَجوا."]]],
  [{"id":"local-araf-30-19-tukhrajun","source":"d533487f725a1c52","reference":"الروم · الآية ١٩","surah":"الروم","word":"تخرجون","page":"4","reading":"local-araf-30-19-tukhrajun","guidancePage":"6"},[["تَخْرُجُونَ","فتح التاء وضم الراء","حمزة والكسائي وابن ذكوان بخلف وخلف العاشر","بُني الفعل للفاعل وأُسند إلى المخاطبين؛ ويذكر المصدر موافقته لسياق «تحيون» و«تموتون» في الأعراف."],["تُخْرَجُونَ","ضم التاء وفتح الراء","أهل سما وهشام وعاصم ويعقوب وأبو جعفر وابن ذكوان بخلف","بُني الفعل للمفعول؛ لأنهم لا يخرجون حتى يُخرَجوا."]]],
  [{"id":"local-araf-7-26-libas","source":"d533487f725a1c52","reference":"الأعراف · الآية ٢٦","surah":"الأعراف","word":"ولباس","page":"7","reading":"local-araf-7-26-libas","guidancePage":"7"},[["وَلِبَاسَ","بالنصب","نافع وابن عامر والكسائي وأبو جعفر","عُطف «لباس التقوى» على «لباسًا» في صدر الآية."],["وَلِبَاسُ","بالرفع","حمزة وابن كثير وأبو عمرو وعاصم ويعقوب وخلف العاشر","استئناف؛ ومن الأوجه التي ذكرها الملف أن «لباس التقوى» مبتدأ وخبره «خير»، أو أن «لباس» خبر لمبتدأ محذوف."]]],
  [{"id":"local-araf-7-32-khalisa","source":"d533487f725a1c52","reference":"الأعراف · الآية ٣٢","surah":"الأعراف","word":"خالصة","page":"8","reading":"local-araf-7-32-khalisa","guidancePage":"8"},[["خَالِصَةٌ","بالرفع","نافع","يجوز أن تكون «خالصة» خبرًا ثانيًا بعد «للذين آمنوا»، أو خبر «هي» مع تعلّق «للذين آمنوا» بها."],["خَالِصَةً","بالنصب","باقي القراء","جعلها المصدر حالًا من الضمير في «للذين آمنوا»."]]],
  [{"id":"local-araf-7-38-talamu","source":"d533487f725a1c52","reference":"الأعراف · الآية ٣٨","surah":"الأعراف","word":"لا تعلمون","page":"9","reading":"local-araf-7-38-talamu","guidancePage":"9"},[["لَا يَعْلَمُونَ","بياء الغيب","شعبة","على الغيبة، ردًّا إلى ﴿قال لكل ضعف﴾؛ أي لا يعلم كل فريق مقدار عذاب الآخر."],["لَا تَعْلَمُونَ","بتاء الخطاب","باقي القراء","على الخطاب، حملًا على معنى ما قبله: لكلٍّ من المخاطَبين ضعف."]]],
  [{"id":"local-araf-7-40-tufattah","source":"d533487f725a1c52","reference":"الأعراف · الآية ٤٠","surah":"الأعراف","word":"تفتح","page":"10","reading":"local-araf-7-40-tufattah","guidancePage":"10"},[["يُفْتَحُ","بياء التذكير وتخفيف التاء","حمزة والكسائي وخلف العاشر","الياء لتذكير الجمع أو للفصل بـ«لهم» بين الفعل والفاعل؛ والتخفيف على أصل الفعل."],["تُفْتَحُ","بتاء التأنيث وتخفيف التاء","أبو عمرو","التاء على تأنيث الجماعة، والتخفيف على أصل الفعل، وهو لا يمنع إرادة التكرار."],["تُفَتَّحُ","بتاء التأنيث وتثقيل التاء","نافع وابن كثير وابن عامر وعاصم وأبو جعفر ويعقوب","التاء على تأنيث الجماعة، والتشديد للتكثير؛ لأن الأبواب جمع."]]],
  [{"id":"local-araf-7-43-wama","source":"d533487f725a1c52","reference":"الأعراف · الآية ٤٣","surah":"الأعراف","word":"وما كنا","page":"11","reading":"local-araf-7-43-wama","guidancePage":"11"},[["مَا كُنَّا","بحذف الواو","ابن عامر","استُغني عن العطف لاتصال الجملتين في المعنى، وهو رسم المصحف الشامي كما في الملف."],["وَمَا كُنَّا","بإثبات الواو","باقي القراء","الواو للاستئناف أو للعطف، وفيها تأكيد ارتباط الجملتين، وبها رسم سائر المصاحف كما في الملف."]]],
  [{"id":"local-araf-7-44-naam","source":"d533487f725a1c52","reference":"الأعراف · الآية ٤٤","surah":"الأعراف","word":"نعم","page":"12","reading":"local-araf-7-44-naam","guidancePage":"12"},[["نَعِمْ","بكسر العين","الكسائي","ذكر الشرح أنها لغة كنانة وهذيل في حرف الجواب."],["نَعَمْ","بفتح العين","باقي القراء","لغة باقي العرب كما في الشرح؛ والوجهان في حرف الجواب بمعنى واحد."]]],
  [{"id":"local-araf-7-114-naam","source":"d533487f725a1c52","reference":"الأعراف · الآية ١١٤","surah":"الأعراف","word":"نعم","page":"12","reading":"local-araf-7-114-naam","guidancePage":"12"},[["نَعِمْ","بكسر العين","الكسائي","ذكر الشرح أنها لغة كنانة وهذيل في حرف الجواب."],["نَعَمْ","بفتح العين","باقي القراء","لغة باقي العرب كما في الشرح؛ والوجهان في حرف الجواب بمعنى واحد."]]],
  [{"id":"local-araf-26-42-naam","source":"d533487f725a1c52","reference":"الشعراء · الآية ٤٢","surah":"الشعراء","word":"نعم","page":"12","reading":"local-araf-26-42-naam","guidancePage":"12"},[["نَعِمْ","بكسر العين","الكسائي","ذكر الشرح أنها لغة كنانة وهذيل في حرف الجواب."],["نَعَمْ","بفتح العين","باقي القراء","لغة باقي العرب كما في الشرح؛ والوجهان في حرف الجواب بمعنى واحد."]]],
  [{"id":"local-araf-37-18-naam","source":"d533487f725a1c52","reference":"الصافات · الآية ١٨","surah":"الصافات","word":"نعم","page":"12","reading":"local-araf-37-18-naam","guidancePage":"12"},[["نَعِمْ","بكسر العين","الكسائي","ذكر الشرح أنها لغة كنانة وهذيل في حرف الجواب."],["نَعَمْ","بفتح العين","باقي القراء","لغة باقي العرب كما في الشرح؛ والوجهان في حرف الجواب بمعنى واحد."]]],
  [{"id":"local-araf-7-44-lana","source":"d533487f725a1c52","reference":"الأعراف · الآية ٤٤","surah":"الأعراف","word":"أن لعنة","page":"13","reading":"local-araf-7-44-lana","guidancePage":"14"},[["أَنْ لَعْنَةُ","بتخفيف نون أن ورفع لعنة","عاصم ونافع وقنبل وأبو عمرو ويعقوب","«أن» مخففة من الثقيلة، واسمها ضمير الشأن، والجملة الاسمية «لعنة الله على الظالمين» خبرها."],["أَنَّ لَعْنَةَ","بتثقيل نون أن ونصب لعنة","البزي وابن عامر وحمزة والكسائي وأبو جعفر وخلف العاشر","«أنّ» عاملة؛ «لعنة» اسمها المنصوب، و«على الظالمين» خبرها."]]],
  [{"id":"local-araf-7-54-yughshi","source":"d533487f725a1c52","reference":"الأعراف · الآية ٥٤","surah":"الأعراف","word":"يغشي","page":"15","reading":"local-araf-7-54-yughshi","guidancePage":"15"},[["يُغَشِّي","بتثقيل الشين وفتح الغين","شعبة وحمزة والكسائي ويعقوب وخلف العاشر","مضارع «غشّى» المضعّف، والتضعيف عَدّى الفعل إلى مفعولين."],["يُغْشِي","بتخفيف الشين وسكون الغين","نافع وأبو عمرو وابن كثير وابن عامر وحفص وأبو جعفر","مضارع «أغشى» المزيد بالهمزة للتعدية. والوجهان يفيدان التغطية."]]],
  [{"id":"local-araf-13-3-yughshi","source":"d533487f725a1c52","reference":"الرعد · الآية ٣","surah":"الرعد","word":"يغشي","page":"15","reading":"local-araf-13-3-yughshi","guidancePage":"15"},[["يُغَشِّي","بتثقيل الشين وفتح الغين","شعبة وحمزة والكسائي ويعقوب وخلف العاشر","مضارع «غشّى» المضعّف، والتضعيف عَدّى الفعل إلى مفعولين."],["يُغْشِي","بتخفيف الشين وسكون الغين","نافع وأبو عمرو وابن كثير وابن عامر وحفص وأبو جعفر","مضارع «أغشى» المزيد بالهمزة للتعدية. والوجهان يفيدان التغطية."]]],
  [{"id":"local-araf-7-58-nakida","source":"d533487f725a1c52","reference":"الأعراف · الآية ٥٨","surah":"الأعراف","word":"نكدا","page":"17","reading":"local-araf-7-58-nakida","guidancePage":"17"},[["نَكَدًا","بفتح الكاف","أبو جعفر","مصدر بمعنى «ذا نكد» بحسب الشرح."],["نَكِدًا","بكسر الكاف","باقي القراء","اسم فاعل أو صفة مشبّهة لما يُنال بتعسّر."]]],
  [{"id":"local-araf-7-54-shams","source":"d533487f725a1c52","reference":"الأعراف · الآية ٥٤","surah":"الأعراف","word":"والشمس والقمر والنجوم مسخرات","page":"18","reading":"local-araf-7-54-shams","guidancePage":"19"},[["وَالشَّمْسُ وَالْقَمَرُ وَالنُّجُومُ مُسَخَّرَاتٌ","بالرفع في الأربعة","ابن عامر","على الاستئناف: الشمس مبتدأ، والقمر والنجوم معطوفان عليها، و«مسخرات» خبر."],["وَالشَّمْسَ وَالْقَمَرَ وَالنُّجُومَ مُسَخَّرَاتٍ","بالنصب في الأربعة","باقي القراء","عطفت الشمس والقمر والنجوم على السماوات والأرض في مفعول «خلق»، و«مسخرات» حال."]]],
  [{"id":"local-araf-7-57-bushra","source":"d533487f725a1c52","reference":"الأعراف · الآية ٥٧","surah":"الأعراف","word":"بشرا","page":"20","reading":"local-araf-7-57-bushra","guidancePage":"21"},[["نُشْرًا","بضم النون وسكون الشين","ابن عامر","جمع «نشور» سُكّنت شينه تخفيفًا، أو جمع «ناشر» كما في الشرح."],["بُشْرًا","بضم الباء وسكون الشين","عاصم","جمع «بشير»؛ لأن الرياح تبشّر بالمطر، وسُكّنت الشين تخفيفًا."],["نَشْرًا","بفتح النون وسكون الشين","حمزة والكسائي وخلف العاشر","على المصدر؛ أي تنشر الرياح السحاب، ومن الأوجه المذكورة أن المصدر في موضع الحال."],["نُشُرًا","بضم النون والشين","نافع وابن كثير وأبو عمرو وأبو جعفر ويعقوب","جمع «نشور» بمعنى ناشر، وقيل جمع «ناشر»؛ وربطه الشرح بإحياء الأرض بالمطر."]]],
  [{"id":"local-araf-25-48-bushra","source":"d533487f725a1c52","reference":"الفرقان · الآية ٤٨","surah":"الفرقان","word":"بشرا","page":"20","reading":"local-araf-25-48-bushra","guidancePage":"21"},[["نُشْرًا","بضم النون وسكون الشين","ابن عامر","جمع «نشور» سُكّنت شينه تخفيفًا، أو جمع «ناشر» كما في الشرح."],["بُشْرًا","بضم الباء وسكون الشين","عاصم","جمع «بشير»؛ لأن الرياح تبشّر بالمطر، وسُكّنت الشين تخفيفًا."],["نَشْرًا","بفتح النون وسكون الشين","حمزة والكسائي وخلف العاشر","على المصدر؛ أي تنشر الرياح السحاب، ومن الأوجه المذكورة أن المصدر في موضع الحال."],["نُشُرًا","بضم النون والشين","نافع وابن كثير وأبو عمرو وأبو جعفر ويعقوب","جمع «نشور» بمعنى ناشر، وقيل جمع «ناشر»؛ وربطه الشرح بإحياء الأرض بالمطر."]]],
  [{"id":"local-araf-27-63-bushra","source":"d533487f725a1c52","reference":"النمل · الآية ٦٣","surah":"النمل","word":"بشرا","page":"20","reading":"local-araf-27-63-bushra","guidancePage":"21"},[["نُشْرًا","بضم النون وسكون الشين","ابن عامر","جمع «نشور» سُكّنت شينه تخفيفًا، أو جمع «ناشر» كما في الشرح."],["بُشْرًا","بضم الباء وسكون الشين","عاصم","جمع «بشير»؛ لأن الرياح تبشّر بالمطر، وسُكّنت الشين تخفيفًا."],["نَشْرًا","بفتح النون وسكون الشين","حمزة والكسائي وخلف العاشر","على المصدر؛ أي تنشر الرياح السحاب، ومن الأوجه المذكورة أن المصدر في موضع الحال."],["نُشُرًا","بضم النون والشين","نافع وابن كثير وأبو عمرو وأبو جعفر ويعقوب","جمع «نشور» بمعنى ناشر، وقيل جمع «ناشر»؛ وربطه الشرح بإحياء الأرض بالمطر."]]],
  [{"id":"local-araf-7-62-ubligh","source":"d533487f725a1c52","reference":"الأعراف · الآية ٦٢","surah":"الأعراف","word":"أبلغكم","page":"23","reading":"local-araf-7-62-ubligh","guidancePage":"23"},[["أُبْلِغُكُمْ","بتخفيف اللام وسكون الباء","أبو عمرو","مضارع «أبلغ» الذي زيدت فيه الهمزة لتعديته إلى مفعولين."],["أُبَلِّغُكُمْ","بتثقيل اللام وفتح الباء","باقي القراء","مضارع «بلّغ» المضعّف للتعدية؛ والقراءتان بمعنى واحد كما ذكر الملف."]]],
  [{"id":"local-araf-7-68-ubligh","source":"d533487f725a1c52","reference":"الأعراف · الآية ٦٨","surah":"الأعراف","word":"أبلغكم","page":"23","reading":"local-araf-7-68-ubligh","guidancePage":"23"},[["أُبْلِغُكُمْ","بتخفيف اللام وسكون الباء","أبو عمرو","مضارع «أبلغ» الذي زيدت فيه الهمزة لتعديته إلى مفعولين."],["أُبَلِّغُكُمْ","بتثقيل اللام وفتح الباء","باقي القراء","مضارع «بلّغ» المضعّف للتعدية؛ والقراءتان بمعنى واحد كما ذكر الملف."]]],
  [{"id":"local-araf-7-75-qala","source":"d533487f725a1c52","reference":"الأعراف · الآية ٧٥","surah":"الأعراف","word":"قال الملأ","page":"24","reading":"local-araf-7-75-qala","guidancePage":"24"},[["وَقَالَ الْمَلَأُ","بزيادة واو","ابن عامر","الواو تربط الجملة بما قبلها بالعطف، وهو رسم المصحف الشامي كما في الشرح."],["قَالَ الْمَلَأُ","دون واو","باقي القراء","على الاستئناف اكتفاءً بالارتباط المعنوي، وهو رسم باقي المصاحف كما في الشرح."]]],
  [{"id":"local-araf-7-113-inna-lana","source":"d533487f725a1c52","reference":"الأعراف · الآية ١١٣","surah":"الأعراف","word":"إن لنا","page":"26","reading":"local-araf-7-113-inna-lana","guidancePage":"26"},[["إِنَّ لَنَا","بالإخبار بهمزة واحدة","حفص ونافع وابن كثير وأبو جعفر","على الإخبار، وفيه إلزام فرعون بالأجر إن غلبوا كما بيّن الملف."],["أَئِنَّ لَنَا","بالاستفهام بزيادة همزة","أبو عمرو وابن عامر وشعبة وحمزة والكسائي ويعقوب وخلف العاشر","الهمزة الأولى للاستفهام والثانية همزة «إنّ»؛ سألوا هل يحصل لهم أجر إن غلبوا."]]],
  [{"id":"local-araf-7-98-awa-amina","source":"d533487f725a1c52","reference":"الأعراف · الآية ٩٨","surah":"الأعراف","word":"أوأمن","page":"27","reading":"local-araf-7-98-awa-amina","guidancePage":"27"},[["أَوْ أَمِنَ","بسكون الواو","نافع وابن كثير وابن عامر وأبو جعفر","الواو من «أو» العاطفة، وذكر الشرح وجهَي الإباحة والتخيير."],["أَوَأَمِنَ","بفتح الواو","أبو عمرو وعاصم وحمزة والكسائي ويعقوب وخلف العاشر","دخلت همزة الاستفهام على واو العطف، نظير دخولها على الفاء في «أفأمن»."]]],
  [{"id":"local-araf-7-105-alayya","source":"d533487f725a1c52","reference":"الأعراف · الآية ١٠٥","surah":"الأعراف","word":"على","page":"28","reading":"local-araf-7-105-alayya","guidancePage":"28"},[["عَلَيَّ","بياء مشددة مفتوحة","نافع","أُضيفت «على» إلى ياء المتكلم، فقُلبت الألف ياء وأُدغمت في ياء المتكلم."],["عَلَى","بالألف","باقي القراء","تتعدّى «حقيق» بـ«على» إلى «أن لا أقول»؛ ويجوز في توجيه الملف أن تكون «على» بمعنى الباء."]]],
  [{"id":"local-araf-7-112-sahir","source":"d533487f725a1c52","reference":"الأعراف · الآية ١١٢","surah":"الأعراف","word":"ساحر","page":"29","reading":"local-araf-7-112-sahir","guidancePage":"29"},[["سَحَّارٍ","بحاء مشددة مفتوحة وبعدها ألف","حمزة والكسائي وخلف العاشر","على وزن «فعّال» للمبالغة، وذكر الملف مناسبة «عليم» بعده."],["سَاحِرٍ","بألف وبعدها حاء مخففة مكسورة","أهل سما وابن عامر وعاصم ويعقوب وأبو جعفر","اسم فاعل من «سحر». ويذكر الشرح أن السياق قد يحمل معه معنى المبالغة."]]],
  [{"id":"local-araf-10-79-sahir","source":"d533487f725a1c52","reference":"يونس · الآية ٧٩","surah":"يونس","word":"ساحر","page":"29","reading":"local-araf-10-79-sahir","guidancePage":"29"},[["سَحَّارٍ","بحاء مشددة مفتوحة وبعدها ألف","حمزة والكسائي وخلف العاشر","على وزن «فعّال» للمبالغة، وذكر الملف مناسبة «عليم» بعده."],["سَاحِرٍ","بألف وبعدها حاء مخففة مكسورة","أهل سما وابن عامر وعاصم ويعقوب وأبو جعفر","اسم فاعل من «سحر». ويذكر الشرح أن السياق قد يحمل معه معنى المبالغة."]]],
  [{"id":"local-araf-7-117-talqaf","source":"d533487f725a1c52","reference":"الأعراف · الآية ١١٧","surah":"الأعراف","word":"تلقف","page":"30","reading":"local-araf-7-117-talqaf","guidancePage":"30"},[["تَلْقَفُ","بتخفيف القاف وسكون اللام","حفص","من «لَقِفَ يَلْقَفُ»، ومعناه أنه يأخذ الشيء بسرعة ويبتلعه."],["تَلَقَّفُ","بتثقيل القاف وفتح اللام","باقي القراء","مضارع «تلقَّف»، والأصل «تتلقّف» فحذفت إحدى التاءين تخفيفًا."]]],
  [{"id":"local-araf-7-127-sanaqtul","source":"d533487f725a1c52","reference":"الأعراف · الآية ١٢٧","surah":"الأعراف","word":"سنقتل","page":"31","reading":"local-araf-7-127-sanaqtul","guidancePage":"31"},[["سَنُقَتِّلُ","بضم النون وكسر التاء وتثقيلها وفتح القاف","ابن عامر والكوفيون وأبو عمرو ويعقوب وخلف العاشر","مضارع «قتَّل» المضعَّف؛ للتكثير والمبالغة."],["سَنَقْتُلُ","بفتح النون وضم التاء وتخفيفها وسكون القاف","نافع وابن كثير وأبو جعفر","مضارع «قتل» مخففًا؛ ويصلح التخفيف لقليل القتل وكثيره."]]],
  [{"id":"local-araf-7-141-yaqtulun","source":"d533487f725a1c52","reference":"الأعراف · الآية ١٤١","surah":"الأعراف","word":"يقتلون","page":"32","reading":"local-araf-7-141-yaqtulun","guidancePage":"32"},[["يَقْتُلُونَ","بفتح الياء وضم التاء وتخفيفها وسكون القاف","نافع","مضارع «قتل» مخففًا؛ ويصلح التخفيف لقليل القتل وكثيره."],["يُقَتِّلُونَ","بضم الياء وكسر التاء وتثقيلها وفتح القاف","باقي القراء","مضارع «قتَّل» المضعَّف؛ والتشديد للتكثير."]]],
  [{"id":"local-araf-7-143-dakka","source":"d533487f725a1c52","reference":"الأعراف · الآية ١٤٣","surah":"الأعراف","word":"دكا","page":"36","reading":"local-araf-7-143-dakka","guidancePage":"37"},[["دَكَّاءَ","دون تنوين وبألف بعد الكاف وبعد الألف همز","حمزة والكسائي وخلف العاشر","ممنوع من الصرف؛ على تشبيه الجبل بالناقة الدكّاء التي لا سنام لها."],["دَكًّا","بالتنوين ودون همز","أهل سما وابن عامر وعاصم وأبو جعفر ويعقوب","مصدر من «دكّ»، أي مندكًّا أو ذا دكّ، ووقع موقع المفعول الثاني لـ«جعل»."]]],
  [{"id":"local-araf-7-144-risalati","source":"d533487f725a1c52","reference":"الأعراف · الآية ١٤٤","surah":"الأعراف","word":"برسالتي","page":"38","reading":"local-araf-7-144-risalati","guidancePage":"39"},[["بِرِسَالَاتِي","بالجمع","أبو عمرو والكوفيون وابن عامر ورويس وخلف العاشر","جمع «رسالة» لاختلاف أنواع الرسالات، ومن وجوهه المطابقة بين «رسالاتي» و«كلامي»."],["بِرِسَالَتِي","بالإفراد","نافع وابن كثير وأبو جعفر وروح","أُفردت الرسالة لأنها تجري مجرى المصدر، فيدل لفظها على القليل والكثير."]]],
  [{"id":"local-araf-7-146-rushd","source":"d533487f725a1c52","reference":"الأعراف · الآية ١٤٦","surah":"الأعراف","word":"الرشد","page":"40","reading":"local-araf-7-146-rushd","guidancePage":"41"},[["الرَّشَدِ","بفتح الراء والشين","حمزة والكسائي وخلف العاشر","لغة في المصدر؛ وقيل إن الرَّشَد بالفتح يراد به الصلاح في الدين."],["الرُّشْدِ","بضم الراء وسكون الشين","أهل سما وابن عامر وعاصم وأبو جعفر ويعقوب","لغة في المصدر؛ وقيل إن الرُّشد بضم الراء وسكون الشين يراد به الصلاح في المال."]]],
  [{"id":"local-araf-7-149-yarhamna","source":"d533487f725a1c52","reference":"الأعراف · الآية ١٤٩","surah":"الأعراف","word":"يرحمنا ربنا ويغفر","page":"44","reading":"local-araf-7-149-yarhamna","guidancePage":"44"},[["تَرْحَمْنَا رَبَّنَا وَتَغْفِرْ","بتاء الخطاب في الفعلين ونصب ربنا","حمزة والكسائي وخلف العاشر","خطاب لله تعالى على معنى الدعاء والتضرّع؛ و«ربنا» منادى حُذف منه حرف النداء."],["يَرْحَمْنَا رَبُّنَا وَيَغْفِرْ","بياء الغيب في الفعلين ورفع ربنا","أهل سما وابن عامر وعاصم وأبو جعفر ويعقوب","خبر بلفظ الغيبة؛ و«ربنا» فاعل مرفوع."]]],
  [{"id":"local-araf-7-150-ibna-umm","source":"d533487f725a1c52","reference":"الأعراف · الآية ١٥٠","surah":"الأعراف","word":"ابن أم","page":"45","reading":"local-araf-7-150-ibna-umm","guidancePage":"46"},[["ابْنَ أُمِّ","بكسر الميم","ابن عامر وشعبة وحمزة والكسائي وخلف العاشر","الأصل «يا ابن أمي»؛ حُذفت ياء المتكلم ودلت الكسرة عليها."],["ابْنَ أُمَّ","بفتح الميم","أهل سما وحفص وأبو جعفر ويعقوب","جُعل التركيب كاسم واحد وبُني الجزآن على الفتح؛ وذكر الملف وجهًا آخر هو قلب الياء ألفًا وحذفها مع بقاء الفتحة."]]],
  [{"id":"local-araf-20-94-ibna-umm","source":"d533487f725a1c52","reference":"طه · الآية ٩٤","surah":"طه","word":"يبنؤم","page":"45","reading":"local-araf-20-94-ibna-umm","guidancePage":"46"},[["يَا ابْنَ أُمِّ","بكسر الميم","ابن عامر وشعبة وحمزة والكسائي وخلف العاشر","الأصل «يا ابن أمي»؛ حُذفت ياء المتكلم ودلت الكسرة عليها."],["يَا ابْنَ أُمَّ","بفتح الميم","أهل سما وحفص وأبو جعفر ويعقوب","جُعل التركيب كاسم واحد وبُني الجزآن على الفتح؛ وذكر الملف وجهًا آخر هو قلب الياء ألفًا وحذفها مع بقاء الفتحة."]]],
  [{"id":"local-araf-7-157-israhum","source":"d533487f725a1c52","reference":"الأعراف · الآية ١٥٧","surah":"الأعراف","word":"إصرهم","page":"47","reading":"local-araf-7-157-israhum","guidancePage":"47"},[["آصَارَهُمْ","بالجمع وبهمز مفتوح ممدود وإثبات ألف بعد الصاد","ابن عامر","جمع «إصر»؛ وجمعه لتعدد الأعباء، ولموافقة الجمع في «الأغلال»."],["إِصْرَهُمْ","بالإفراد وبهمز مكسور غير ممدود ودون ألف","أهل سما وعاصم وحمزة والكسائي وأبو جعفر ويعقوب وخلف العاشر","مصدر مفرد اللفظ يدل على القليل والكثير، ويذكر الشرح أن من معانيه الثقل."]]],
  [{"id":"local-araf-7-164-madhira","source":"d533487f725a1c52","reference":"الأعراف · الآية ١٦٤","surah":"الأعراف","word":"معذرة","page":"51","reading":"local-araf-7-164-madhira","guidancePage":"51"},[["مَعْذِرَةً","بالنصب","حفص","مفعول لأجله بتقدير فعل محذوف، أو مصدر مفعول مطلق؛ وذكر الملف كلا الوجهين."],["مَعْذِرَةٌ","بالرفع","باقي القراء","خبر لمبتدأ محذوف؛ أي موعظتنا معذرة أو هي معذرة."]]],
  [{"id":"local-araf-7-170-yumsikun","source":"d533487f725a1c52","reference":"الأعراف · الآية ١٧٠","surah":"الأعراف","word":"يمسكون","page":"54","reading":"local-araf-7-170-yumsikun","guidancePage":"54"},[["يُمْسِكُونَ","بتخفيف السين وسكون الميم","شعبة","مضارع «أمسك»، ومفعوله محذوف على أحد الأوجه التي ذكرها الشرح."],["يُمَسِّكُونَ","بتثقيل السين وفتح الميم","باقي القراء","مضارع «مسَّك» للتكثير والتكرير، بمعنى التمسك بما في الكتاب."]]],
  [{"id":"local-araf-7-172-taqulu","source":"d533487f725a1c52","reference":"الأعراف · الآية ١٧٢","surah":"الأعراف","word":"تقولوا","page":"58","reading":"local-araf-7-172-taqulu","guidancePage":"58"},[["يَقُولُوا","بياء الغيب","أبو عمرو","على نسق الغيبة في السياق، ومنه «وكنا ذرية من بعدهم»."],["تَقُولُوا","بتاء الخطاب","باقي القراء","لمناسبة الخطاب المتقدم «ألست بربكم»، أو على الالتفات من الغيبة إلى الخطاب كما ذكر المصدر."]]],
  [{"id":"local-araf-7-173-taqulu","source":"d533487f725a1c52","reference":"الأعراف · الآية ١٧٣","surah":"الأعراف","word":"تقولوا","page":"58","reading":"local-araf-7-173-taqulu","guidancePage":"58"},[["يَقُولُوا","بياء الغيب","أبو عمرو","على نسق الغيبة في السياق، ومنه «وكنا ذرية من بعدهم»."],["تَقُولُوا","بتاء الخطاب","باقي القراء","لمناسبة الخطاب المتقدم «ألست بربكم»، أو على الالتفات من الغيبة إلى الخطاب كما ذكر المصدر."]]],
  [{"id":"local-araf-7-186-yadharhum","source":"d533487f725a1c52","reference":"الأعراف · الآية ١٨٦","surah":"الأعراف","word":"ويذرهم","page":"61","reading":"local-araf-7-186-yadharhum","guidancePage":"61"},[["وَيَذَرْهُمْ","بالجزم وياء الغيب","حمزة والكسائي وخلف العاشر","ياء الغيبة لمناسبة «من يضلل الله»، والجزم بالعطف على محل جواب الشرط"],["وَيَذَرُهُمْ","بالرفع وياء الغيب","عاصم وأبو عمرو ويعقوب","ياء الغيبة لمناسبة «من يضلل الله»، والرفع على الاستئناف."],["وَنَذَرُهُمْ","بالرفع ونون العظمة","نافع وابن كثير وابن عامر وأبو جعفر","الرفع على الاستئناف، والنون للتعظيم في توجيه المصدر."]]],
  [{"id":"local-araf-7-190-shuraka","source":"d533487f725a1c52","reference":"الأعراف · الآية ١٩٠","surah":"الأعراف","word":"شركاء","page":"62","reading":"local-araf-7-190-shuraka","guidancePage":"62"},[["شُرَكَاءَ","بضم الشين وفتح الراء والمد والهمز بلا تنوين","حفص وحمزة والكسائي وابن كثير وأبو عمرو وابن عامر ويعقوب وخلف العاشر","جمع «شريك»، كشهيد وشهداء، والمعنى واحد في القراءتين كما في الشرح."],["شِرْكًا","بكسر الشين وسكون الراء والتنوين دون مد أو همز","نافع وشعبة وأبو جعفر","على تقدير «ذا شرك» أو «ذوي شرك» بحذف المضاف، أو بمعنى جعل لغيره نصيبًا كما في الملف."]]],
  [{"id":"local-araf-7-193-yattabiukum","source":"d533487f725a1c52","reference":"الأعراف · الآية ١٩٣","surah":"الأعراف","word":"لا يتبعوكم","page":"63","reading":"local-araf-7-193-yattabiukum","guidancePage":"63"},[["لَا يَتْبَعُوكُمْ","بتخفيف التاء وسكونها وفتح الباء","نافع","مضارع «تبع» المخفف، وذكر الشرح أن استعماله أقل."],["لَا يَتَّبِعُوكُمْ","بتثقيل التاء وفتحها وكسر الباء","باقي القراء","مضارع «اتّبع». يذكر الملف أن «تبع» و«اتّبع» قد يأتيان بمعنى واحد، وينقل من فرّق بينهما."]]],
  [{"id":"local-araf-7-201-taif","source":"d533487f725a1c52","reference":"الأعراف · الآية ٢٠١","surah":"الأعراف","word":"طائف","page":"64","reading":"local-araf-7-201-taif","guidancePage":"64"},[["طَيْفٌ","بحذف الألف وإثبات ياء ساكنة دون همز","الكسائي وابن كثير وأبو عمرو ويعقوب","مصدر من «طاف يطيف» في أحد توجيهات الملف، ويُطلق هنا على خيال أو خاطرة من الشيطان."],["طَائِفٌ","بإثبات ألف بعد الطاء وبعدها همزة مكسورة","نافع وابن عامر وعاصم وحمزة وأبو جعفر وخلف العاشر","اسم فاعل من «طاف يطوف»، وأُطلق هنا على ما يخطر في النفس ويدفعها إلى المنهي عنه."]]],
  [{"id":"local-araf-7-202-yamudduhum","source":"d533487f725a1c52","reference":"الأعراف · الآية ٢٠٢","surah":"الأعراف","word":"يمدونهم","page":"65","reading":"local-araf-7-202-yamudduhum","guidancePage":"65"},[["يُمِدُّونَهُمْ","بضم الياء وكسر الميم","نافع وأبو جعفر","من «أمدّ يُمدّ» الرباعي. وذكر الملف أنه يُستعمل في المستحب، وحُمل هنا على المجاز على أحد الأقوال."],["يَمُدُّونَهُمْ","بفتح الياء وضم الميم","باقي القراء","من «مدّ يَمُدّ». وذكر الملف أن الورود في المكروه يناسب سياق الغي على أحد الأقوال."]]],
  [{"id":"local-araf-7-195-yabtishun","source":"d533487f725a1c52","reference":"الأعراف · الآية ١٩٥","surah":"الأعراف","word":"يبطشون","page":"66","reading":"local-araf-7-195-yabtishun","guidancePage":"66"},[["يَبْطُشُونَ","بضم الطاء","أبو جعفر","ضم الطاء لغة في «بطش»، ومعناه الأخذ بقوة."],["يَبْطِشُونَ","بكسر الطاء","باقي القراء","كسر الطاء لغة في «بطش» بالمعنى نفسه."]]],
];

function applyReviewedFarsh() {
  const byId = new Map(verses.map(verse => [verse.id, verse]));
  for (const [verified, faces] of reviewedFarsh) {
    const current = byId.get(verified.id);
    if (!current) {
      if (Object.hasOwn(readings, verified.reading)) continue;
      verses.push(verified);
      readings[verified.reading] = faces;
      continue;
    }
    // Match every face before adding guidance; never overwrite existing text.
    const imported = readings[current.reading] || [];
    if (current.source !== verified.source || String(current.page) !== String(verified.page) ||
        imported.length !== faces.length ||
        imported.some((row, i) => row.slice(0, 3).some((value, j) => value !== faces[i][j]))) continue;
    if (imported.every(row => !row[3].trim())) current.guidancePage = verified.guidancePage;
    readings[current.reading] = imported.map((row, i) =>
      row[3].trim() ? row : [...row.slice(0, 3), faces[i][3]]);
  }
}

const sections = {
  farsh: 'المصحف التفاعلي',
  shatibiyyah: 'أصول الشاطبية',
  durrah: 'أصول الدرة',
  supplements: 'التتمات',
};
const descriptions = {
  farsh: 'تصفّح مواضع الفرش في ملفات الشرح',
  shatibiyyah: 'تصفّح أبواب الشاطبية',
  durrah: 'تصفّح أبواب الدرة',
  supplements: 'تصفّح موضوعات التتمات',
};
let sources = [];
let verses = [];
let readings = {};
let sourceError = false;
let localReviewError = false;
let sourceRequest;
const routeState = new Map();
let currentRoute = location.hash;
let renderVersion = 0;

function el(tag, text, attrs = {}) {
  const element = document.createElement(tag);
  if (text) element.textContent = text;
  for (const [key, value] of Object.entries(attrs)) element.setAttribute(key, value);
  return element;
}

function link(label, route, className = 'card') {
  return el('a', label, { href: route, class: className });
}

function normalize(text) {
  return text.normalize('NFKC').replace(/[\p{M}\p{Cf}ـ]/gu, '')
    .replace(/[أإآٱ]/g, 'ا').replace(/ى/g, 'ي')
    .replace(/[٠-٩۰-۹]/g, digit => String('٠١٢٣٤٥٦٧٨٩۰۱۲۳۴۵۶۷۸۹'.indexOf(digit) % 10));
}

function cardList() {
  return el('div', '', { class: 'grid' });
}

function search(entries, state) {
  const label = el('label', 'البحث في ملفات الشرح', { for: 'search' });
  const input = el('input', '', { id: 'search', type: 'search', placeholder: 'اسم سورة أو كلمة أو موضوع' });
  const results = cardList();
  const status = el('p', '', { role: 'status' });
  const index = entries.flatMap(source => source.pages.map(page => ({
    source, page, text: normalize([titleFor(source), page.surahLabel, page.searchText].join(' ')),
  })));
  function showResults() {
    state.query = input.value;
    results.replaceChildren();
    const query = normalize(input.value.trim());
    status.textContent = '';
    if (!query) return;
    const terms = query.split(/\s+/);
    const hits = index.filter(entry => terms.every(term => entry.text.includes(term)));
    hits.slice(0, 60).forEach(({ source, page }) => {
      results.append(link(`${page.surahLabel || titleFor(source)} · ص ${page.number}`, page.route));
    });
    status.textContent = hits.length > 60 ? `أول 60 نتيجة من ${hits.length}، حدّد البحث للمزيد.` :
      hits.length ? `${hits.length} نتيجة من النص المستخرج آليًا` : 'لم تظهر نتائج في النص المتاح.';
  }
  input.value = state.query || '';
  input.addEventListener('input', showResults);
  showResults();
  return [label, input, status, results];
}

function titleFor(source) {
  return source.filename.replace(/^_+|\.pdf$/g, '').replaceAll('_', ' ')
    .replace(/\s+من الشاطبية والدرة\s*الراسخات\s*$|\s+الراسخات\s*$/g, '').trim();
}

const homeOrder = Object.freeze(['farsh', 'shatibiyyah', 'durrah', 'supplements']);

function cover() {
  const hero = el('section', '', { class: 'hero' });
  hero.append(el('h1', 'مُيسّر القراءات'), el('p', 'القراءات العشر بين يديك'));
  const cards = el('nav', '', { class: 'grid home-grid', 'aria-label': 'أقسام مُيسّر القراءات' });
  for (const key of homeOrder) {
    const card = link('', key === 'durrah' ? 'usul-al-durra.html' : key === 'shatibiyyah' ? 'usul-al-shatibiyya.html' : `#section/${key}`);
    card.append(el('strong', sections[key]), el('div', descriptions[key], { class: 'muted' }));
    cards.append(card);
  }
  main.append(hero, link('افتح الآيات التفاعلية', '#verses', 'button primary'), cards);
}

let placementIndex = new Map();
let indexedVerseCount = -1;
function linkedPositions(source, page) {
  if (indexedVerseCount !== verses.length) {
    placementIndex = new Map();
    for (const verse of verses) {
      const seen = new Set();
      for (const placement of [verse, ...(verse.relatedImages || []), ...(verse.localPages || [])]) {
        const key = verse.source + '/' + String(placement.page);
        if (seen.has(key)) continue;
        seen.add(key);
        if (!placementIndex.has(key)) placementIndex.set(key, []);
        placementIndex.get(key).push({ ...verse, rect: placement.rect });
      }
    }
    indexedVerseCount = verses.length;
  }
  return placementIndex.get(source.id + '/' + String(page.number)) || [];
}

function coverageText(entries) {
  const studyPages = source => source.pages.filter(page => String(page.number) !== '1');
  const total = entries.reduce((sum, source) => sum + studyPages(source).length, 0);
  const linked = entries.reduce((sum, source) => sum + studyPages(source).filter(page => linkedPositions(source, page).length).length, 0);
  const format = new Intl.NumberFormat('ar');
  const wordLinked = entries.reduce((sum, source) => sum + studyPages(source).filter(page => linkedPositions(source, page).some(item => !item.pageReview)).length, 0);
  return `${format.format(linked)} من ${format.format(total)} صفحة شرح مرتبطة (بعد استبعاد الأغلفة؛ منها ${format.format(linked - wordLinked)} مواد عامة أو صفحات لم تستكمل نصيًا) · لا يعني الربط اكتمال المراجعة العلمية.`;
}

function section(key, state) {
  if (!Object.hasOwn(sections, key)) return missing();
  main.append(el('h1', sections[key]));
  if (key === 'supplements') {
    main.append(el('p', 'العناوين كما وردت في فهرس ملف «المفيد في شرح متني الشاطبية والدرة»، ص ٥:'));
    const list = el('ul');
    for (const title of ['باب التكبير', 'باب مخارج الحروف وصفاتها']) list.append(el('li', title));
    main.append(list, el('p', 'لم يتوفر شرح البابين في المرفقات، لذلك لم يُضف شرح لهما.'));
    return;
  }
  if (sourceError) {
    main.append(el('p', 'تُعرض ملفات الشرح في نسخة المراجعة الخاصة.'));
    return;
  }
  const entries = sources.filter(source => source.section === key);
  if (!entries.length) {
    main.append(el('p', 'لم تتوفر مادة مستقلة لهذا القسم في المرفقات الحالية.'));
    return;
  }
  main.append(el('p', coverageText(entries), { class: 'muted' }), ...search(entries, state));
  const groups = new Map();
  for (const source of entries) {
    for (const page of source.pages) {
      if (!page.surahLabel) continue;
      const pages = groups.get(page.surahLabel) || [];
      pages.push([source, page]);
      groups.set(page.surahLabel, pages);
    }
  }
  if (groups.size) {
    main.append(el('h2', 'عناوين السور في الصفحات'));
    for (const [name, entries] of groups) {
      const group = el('details');
      group.open = state.openGroups?.has(name) || false;
      group.addEventListener('toggle', () => {
        state.openGroups ??= new Set();
        if (group.open) state.openGroups.add(name);
        else state.openGroups.delete(name);
      });
      const cards = cardList();
      group.append(el('summary', name), cards);
      for (const [source, page] of entries) {
        cards.append(link(`${titleFor(source)} · ص ${page.number}`, page.route));
      }
      main.append(group);
    }
  }
  const pageCount = entries.reduce((total, source) => total + source.pages.length, 0);
  const number = new Intl.NumberFormat('ar');
  main.append(el('h2', 'ملفات الفرش'),
    el('p', `${number.format(entries.length)} ملفًا · ${number.format(pageCount)} صفحة`));
  const list = cardList();
  entries.forEach(source => {
    const card = link('', `#source/${source.id}`);
    card.append(el('strong', titleFor(source)), el('div', coverageText([source]), { class: 'muted' }));
    list.append(card);
  });
  main.append(list);
}

function missing() {
  main.append(el('h1', 'الصفحة غير متاحة'), link('الصفحة الرئيسية', '#', 'button'));
}

function verseRoute(verse) {
  return '#verse/' + verse.id;
}

const mushafOrder = 'الفاتحة|البقرة|آل عمران|النساء|المائدة|الأنعام|الأعراف|الأنفال|التوبة|يونس|هود|يوسف|الرعد|إبراهيم|الحجر|النحل|الإسراء|الكهف|مريم|طه|الأنبياء|الحج|المؤمنون|النور|الفرقان|الشعراء|النمل|القصص|العنكبوت|الروم|لقمان|السجدة|الأحزاب|سبأ|فاطر|يس|الصافات|ص|الزمر|غافر|فصلت|الشورى|الزخرف|الدخان|الجاثية|الأحقاف|محمد|الفتح|الحجرات|ق|الذاريات|الطور|النجم|القمر|الرحمن|الواقعة|الحديد|المجادلة|الحشر|الممتحنة|الصف|الجمعة|المنافقون|التغابن|الطلاق|التحريم|الملك|القلم|الحاقة|المعارج|نوح|الجن|المزمل|المدثر|القيامة|الإنسان|المرسلات|النبأ|النازعات|عبس|التكوير|الانفطار|المطففين|الانشقاق|البروج|الطارق|الأعلى|الغاشية|الفجر|البلد|الشمس|الليل|الضحى|الشرح|التين|العلق|القدر|البينة|الزلزلة|العاديات|القارعة|التكاثر|العصر|الهمزة|الفيل|قريش|الماعون|الكوثر|الكافرون|النصر|المسد|الإخلاص|الفلق|الناس'.split('|');
const surahRank = new Map(mushafOrder.map((name, i) => [normalize(name), i]));
function ayahNumber(verse) {
  const match = normalize(verse.reference || '').match(/(?:الاية|اية)\s*(\d+)/);
  return match ? Number(match[1]) : null;
}
function verseOrder(a, b) {
  return (surahRank.get(normalize(a.surah || '')) ?? 999) -
    (surahRank.get(normalize(b.surah || '')) ?? 999) ||
    Number(!!a.pageReview) - Number(!!b.pageReview) ||
    (ayahNumber(a) ?? 9999) - (ayahNumber(b) ?? 9999) ||
    Number(a.page) - Number(b.page);
}
function verseMatches(verse, query, surah, type, number) {
  if (surah && verse.surah !== surah) return false;
  if (type === 'words' && verse.pageReview) return false;
  if (type === 'pages' && !verse.pageReview) return false;
  if (number && (verse.pageReview || ayahNumber(verse) !== Number(number))) return false;
  const terms = normalize(query.trim()).split(/\s+/).filter(Boolean);
  const candidate = normalize([verse.reference, verse.surah, verse.word,
    ...(readings[verse.reading] || []).map(row => row.slice(0,3).join(' '))].join(' '));
  return terms.every(term => /^\d+$/.test(term) ? ayahNumber(verse) === Number(term) : candidate.includes(term));
}
function interactiveIndex(state) {
  main.append(el('h1', 'مواضع القراءات'),
    el('p', 'ابحث بالسورة أو الآية أو الكلمة أو القارئ. اختر الموضع لعرض أوجه القراءة والتوجيه المتاح نصيًا.'));
  if (localReviewError) main.append(el('p', 'تعذّر تحميل الإضافات المحلية؛ تُعرض المواضع الأساسية فقط.', { role: 'status' }));
  const controls = el('div', '', { class: 'search-controls' });
  function field(labelText, input) {
    const wrapper = el('div', '', { class: 'search-field' });
    wrapper.append(el('label', labelText, { for: input.id }), input);
    controls.append(wrapper);
  }
  const input = el('input', '', { id: 'verse-search', type: 'search', placeholder: 'مثال: البقرة ١٧٣ أو ورش', autocomplete: 'off' });
  const surah = el('select', '', { id: 'verse-surah' });
  surah.append(el('option', 'جميع السور', { value: '' }));
  const names = [...new Set(verses.map(verse => verse.surah).filter(Boolean))].sort((a,b) =>
    (surahRank.get(normalize(a)) ?? 999) - (surahRank.get(normalize(b)) ?? 999) || a.localeCompare(b,'ar'));
  for (const name of names) surah.append(el('option', name, { value: name }));
  const number = el('input', '', { id: 'verse-number', type: 'text', inputmode: 'numeric', placeholder: 'رقم الآية' });
  const filter = el('select', '', { id: 'verse-type' });
  for (const [value, title] of [['words','مواضع الآيات'],['pages','مواد قيد التفريغ'],['all','الكل']]) filter.append(el('option', title, { value }));
  field('البحث', input); field('السورة', surah); field('رقم الآية', number); field('نوع الموضع', filter);
  const clear = el('button', 'مسح البحث', { type: 'button', class: 'clear-search' });
  const status = el('p', '', { role: 'status', 'aria-live': 'polite' });
  const list = cardList();
  list.classList.add('verse-results');
  const more = el('button', 'عرض المزيد', { type: 'button', class: 'load-more' });
  const format = new Intl.NumberFormat('ar');
  const ordered = verses.slice().sort(verseOrder);
  input.value = state.query || ''; surah.value = state.surah || '';
  number.value = state.number || ''; filter.value = state.type || 'words';
  let limit = state.limit || 36;
  function update(reset = false) {
    if (reset) limit = 36;
    Object.assign(state, { query: input.value, surah: surah.value, number: number.value, type: filter.value, limit });
    const numeric = normalize(number.value.trim());
    const validNumber = !numeric || /^[0-9]+$/.test(numeric) && Number(numeric) > 0;
    number.setAttribute('aria-invalid', String(!validNumber));
    const matches = validNumber ? ordered.filter(verse => verseMatches(verse, input.value, surah.value, filter.value, numeric)) : [];
    list.replaceChildren(...matches.slice(0, limit).map(verse => {
      const card = link('', verseRoute(verse));
      card.append(el('span', verse.reference, { class: 'muted result-reference' }), el('strong', verse.word));
      if (verse.pageReview) card.append(el('div', 'موضوع قيد التفريغ', { class: 'muted' }));
      else if (verse.imageOnly) card.append(el('div', 'التفريغ النصي قيد الاستكمال', { class: 'muted' }));
      return card;
    }));
    const pages = matches.filter(verse => verse.pageReview).length;
    status.textContent = !validNumber ? 'أدخل رقم آية صحيحًا.' : !verses.length ? 'تعذّر تحميل الفهرس.' :
      matches.length ? 'عرض ' + format.format(Math.min(limit,matches.length)) + ' من ' + format.format(matches.length) + ' نتيجة · ' + format.format(matches.length - pages) + ' موضع آية · ' + format.format(pages) + ' بطاقة صفحة' : 'لا توجد نتائج مطابقة.';
    more.hidden = matches.length <= limit;
  }
  for (const element of [input, number]) element.addEventListener('input', () => update(true));
  for (const element of [surah, filter]) element.addEventListener('change', () => update(true));
  clear.onclick = () => { input.value = ''; surah.value = ''; number.value = ''; filter.value = 'words'; update(true); input.focus(); };
  more.onclick = () => { limit += 36; update(); };
  update();
  main.append(controls, clear, status, list, more);
}

function verseView(verse, index) {
  const navigation = el('nav', '', { 'aria-label': 'التنقل بين المواضع' });
  navigation.append(link('فهرس الآيات', '#verses', 'button'));
  const sequence = verses.filter(item => item.surah === verse.surah && !!item.pageReview === !!verse.pageReview).sort(verseOrder);
  const position = sequence.findIndex(item => item.id === verse.id);
  if (sequence[position - 1]) navigation.append(link('السابق في السورة', verseRoute(sequence[position - 1]), 'button'));
  if (sequence[position + 1]) navigation.append(link('التالي في السورة', verseRoute(sequence[position + 1]), 'button'));
  main.append(navigation);
  const sheet = el('article', '', { class: 'reading-sheet' });
  const title = el('header', '', { class: 'reading-title' });
  title.append(el('span', verse.reference), el('h1', verse.word));
  if (verse.pageReview) title.append(el('p', 'موضوع من الشرح قيد استكمال التفريغ النصي', { class: 'muted' }));
  sheet.append(title);

  const fullAyah = typeof verse.before === 'string' && typeof verse.after === 'string' && !!(verse.before.trim() || verse.after.trim());
  const trigger = el('button', '', {
    class: 'ayah', type: 'button', 'aria-expanded': 'false', 'aria-controls': 'readings',
  });
  if (fullAyah) trigger.append(document.createTextNode(verse.before), el('mark', verse.word), document.createTextNode(verse.after));
  else trigger.append(el('mark', verse.word));
  const panel = el('section', '', { id: 'readings', hidden: '' });
  const choices = el('div', '', { class: 'reading-choices' });
  const guidance = el('div', '', { class: 'reading-guidance' });
  guidance.append(el('h3', 'التوجيه'));
  for (const [form, description, readers, explanation] of readings[verse.reading] || []) {
    const card = el('article', '', { class: 'reading-face' });
    card.append(el('h3', form), el('p', description), el('h4', 'من قرأ بها'),
      el('p', readers, { class: 'readers' }));
    const item = el('p');
    item.append(el('strong', form + ' '), document.createTextNode(explanation || ''));
    choices.append(card);
    if (explanation) guidance.append(item);
  }
  if (choices.children.length) panel.append(el('h2', 'أوجه القراءة'), choices);
  else panel.append(el('p', 'لم يكتمل التفريغ النصي لهذا الموضع بعد.', { class: 'muted' }));
  if (guidance.children.length > 1) panel.append(guidance);
  const witnesses = (Array.isArray(verse.witnesses) ? verse.witnesses : [verse.witnesses]).filter(item => typeof item === 'string' && item.trim());
  if (witnesses.length) {
    const evidence = el('section', '', { class: 'reading-guidance' });
    evidence.append(el('h3', 'الشواهد'));
    for (const witness of witnesses) evidence.append(el('p', witness));
    panel.append(evidence);
  }
  // Preserve scientific review flags, but do not display generic references to images.
  if (typeof verse.localNote === 'string' && verse.localNote.trim() &&
      !/^(?:نقل من الجدول الأصلي للمراجعة[؛،:]?\s*الشاهد والتوجيه الكامل في صور المصدر\.?|الشواهد والتوجيه في صور المصدر\.?)$/.test(verse.localNote.trim())) {
    panel.append(el('p', verse.localNote, { class: 'muted review-note' }));
  }
  const toggleLabel = el('span', 'عرض أوجه القراءة والشرح', { class: 'reading-toggle-label' });
  trigger.append(toggleLabel);
  trigger.onclick = () => {
    panel.hidden = !panel.hidden;
    trigger.setAttribute('aria-expanded', String(!panel.hidden));
    toggleLabel.textContent = panel.hidden ? 'عرض أوجه القراءة والشرح' : 'إخفاء أوجه القراءة والشرح';
  };
  const provenance = el('p', '', { class: 'verse-source' });
  const source = sources.find(item => item.id === verse.source);
  if (source) provenance.append(el('span', titleFor(source) + ' · ص ' + verse.page +
    (verse.guidancePage && verse.guidancePage !== String(verse.page) ? ' · التوجيه ص ' + verse.guidancePage : '')));
  const sourceLinks = el('div', '', { class: 'actions' });
  sourceLinks.append(link('العودة إلى الفهرس', '#verses', 'button'),
    el('a', 'قناة شرح الفرش على التليجرام', { href: farshTelegram, target: '_blank', rel: 'noopener noreferrer', class: 'button' }));
  provenance.append(sourceLinks);
  sheet.append(el('p', verse.pageReview ? 'اضغط عنوان الموضوع لعرض ما توفر من النص.' : fullAyah ? 'اضغط الآية لعرض أوجه القراءة.' : 'اضغط كلمة القراءة لعرض الأوجه والتوجيه. المعروض هو موضع القراءة وليس نص الآية كاملًا.', { class: 'verse-hint' }),
    trigger, panel);
  main.append(sheet, provenance);
}

function sourceView(source) {
  main.append(el('h1', titleFor(source)), el('p', coverageText([source]), { class: 'muted' }));
  const list = cardList();
  const available = source.pages.map(page => ({ page, matches: linkedPositions(source, page) }));
  const firstMissing = available.find(entry => String(entry.page.number) !== '1' && !entry.matches.length);
  if (firstMissing) main.append(link('أول صفحة غير مرتبطة', firstMissing.page.route, 'button'));
  const firstPageReview = available.find(entry => entry.matches.length && entry.matches.every(verse => verse.pageReview));
  if (firstPageReview) main.append(link('أول صفحة تنتظر ربط الكلمات', firstPageReview.page.route, 'button'));
  main.append(el('h2', 'جميع صفحات الملف'));
  const number = new Intl.NumberFormat('ar');
  for (const { page, matches } of available) {
    const card = link('', page.route);
    card.append(el('strong', 'صفحة ' + number.format(Number(page.number))),
      el('div', String(page.number) === '1' ? 'غلاف المصدر' : matches.length ? matches.every(verse => verse.pageReview) ? 'التفريغ النصي غير مكتمل' : number.format(matches.filter(verse => !verse.pageReview).length) + ' موضع آية مرتبط' : 'لم تُربط بموضع تفاعلي بعد', { class: 'muted' }));
    list.append(card);
  }
  main.append(list);
}

function positionCard(verse, page) {
  const card = link('', verseRoute(verse), 'position-card');
  card.append(el('strong', verse.word), el('span', verse.reference));
  if (verse.pageReview || !(readings[verse.reading] || []).length)
    card.append(el('span', 'التفريغ النصي قيد الاستكمال', { class: 'muted' }));
  return card;
}

function pageView(source, page) {
  const matches = linkedPositions(source, page);
  const title = el('h1', titleFor(source));
  const nav = el('nav', '', { 'aria-label': 'التنقل بين المواضع' });
  nav.append(link('فهرس الآيات', '#verses', 'button'));
  nav.append(link('مواضع هذا الشرح', '#source/' + source.id, 'button'));
  const pageIndex = source.pages.findIndex(item => String(item.number) === String(page.number));
  if (source.pages[pageIndex - 1]) nav.append(link('الصفحة السابقة', source.pages[pageIndex - 1].route, 'button'));
  if (source.pages[pageIndex + 1]) nav.append(link('الصفحة التالية', source.pages[pageIndex + 1].route, 'button'));
  main.append(nav, title, el('p', 'صفحة ' + new Intl.NumberFormat('ar').format(Number(page.number)), { class: 'muted' }));
  if (!matches.length) {
    main.append(el('p', 'لم يُستكمل تفريغ محتوى هذه الصفحة إلى مواضع تفاعلية.'));
    return;
  }
  const list = cardList();
  for (const verse of matches) list.append(positionCard(verse, page));
  main.append(el('p', 'اختر موضع القراءة لعرض الأوجه والتوجيه نصيًا.'), list);
}

async function loadSources() {
  try {
    const response = await fetch(content + 'manifest.json');
    if (!response.ok) throw new Error('Missing local manifest');
    ({ sources } = await response.json());
    const [addedVerses, addedReadings] = await Promise.all([
      fetch(content + 'verses.json').then(response => response.json()),
      fetch(content + 'readings.json').then(response => response.json()),
    ]).catch(() => [[], {}]);
    verses = addedVerses;
    readings = addedReadings;
    // Local-only supplemental records are never required for the public build.
    try {
      const localResponse = await fetch(content + 'local-review/index.json');
      if (localResponse.ok) {
        const local = await localResponse.json();
        if (!Array.isArray(local.verses) || !local.readings || typeof local.readings !== 'object') throw new Error('Invalid local data');
        const ids = new Set(verses.map(verse => verse.id));
        const localIds = new Set();
        for (const verse of local.verses) {
          const source = sources.find(item => item.id === verse.source);
          if (!source || !source.pages.some(page => String(page.number) === String(verse.page)) ||
            ids.has(verse.id) || localIds.has(verse.id) || Object.hasOwn(readings, verse.reading) ||
            typeof verse.id !== 'string' || typeof verse.word !== 'string' ||
            !Array.isArray(local.readings[verse.reading]) || local.readings[verse.reading].some(row => !Array.isArray(row) || row.length !== 4 || row.some(value => typeof value !== 'string'))) throw new Error('Invalid local text record');
          localIds.add(verse.id);
        }
        for (const verse of local.verses) {
          const last = verses.findLastIndex(item => item.source === verse.source);
          if (last >= 0) {
            verses.splice(last + 1, 0, verse);
          } else {
            const sourceOrder = sources.findIndex(item => item.id === verse.source);
            const nextSource = verses.findIndex(item => sources.findIndex(source => source.id === item.source) > sourceOrder);
            if (nextSource >= 0) verses.splice(nextSource, 0, verse);
            else verses.push(verse);
          }
          readings[verse.reading] = local.readings[verse.reading];
        }
      } else if (localResponse.status !== 404) throw new Error('Local data unavailable');
    } catch { localReviewError = true; }
    applyReviewedFarsh();
  } catch {
    sourceError = true;
  }
}

async function render() {
  const version = ++renderVersion;
  main.replaceChildren();
  const route = location.hash;
  const [kind, id, number] = route.slice(1).split('/');
  document.body.classList.toggle('is-home', !kind);
  if (!kind) return cover();
  if (kind === 'section' && (id === 'durrah' || id === 'shatibiyyah')) {
    location.replace(id === 'durrah' ? 'usul-al-durra.html' : 'usul-al-shatibiyya.html');
    return;
  }
  main.append(link('الرئيسية', '#', 'button'));
  const status = el('p', 'جارٍ تحميل فهرس المصادر…', { role: 'status' });
  main.append(status);
  sourceRequest ??= loadSources();
  await sourceRequest;
  if (version !== renderVersion) return;
  status.remove();
  const state = routeState.get(route) || {};
  routeState.set(route, state);
  if (kind === 'section') return section(id, state);
  if (kind === 'verses') return interactiveIndex(state);
  if (kind === 'verse') {
    const index = verses.findIndex(verse => verse.id === id);
    return index < 0 ? missing() : verseView(verses[index], index);
  }
  const source = sources.find(item => item.id === id);
  if (!source) return missing();
  if (kind === 'source') return sourceView(source);
  const page = source.pages.find(item => String(item.number) === number);
  if (kind === 'page' && page) return pageView(source, page);
  missing();
}

history.scrollRestoration = 'manual';
render();
addEventListener('hashchange', async () => {
  const previous = routeState.get(currentRoute) || {};
  previous.scroll = scrollY;
  routeState.set(currentRoute, previous);
  const route = location.hash;
  currentRoute = route;
  await render();
  if (location.hash !== route) return;
  main.focus({ preventScroll: true });
  scrollTo(0, routeState.get(route)?.scroll || 0);
});
