// Help, FAQ, About, Contact, Privacy and Terms pages, in English and Arabic.
// A plain script (not a module) so app.js can read it as globalThis.HT_INFO.
// Every text here is written by us: no user input goes into these strings.
(function () {
  const REPO = "https://github.com/yaseen369/hiring-tracker";
  const PORTFOLIO = "https://yaseen369.github.io";
  const EMAIL = "yassin.freelance.eng@gmail.com";
  const WHATSAPP = "905488665458"; // international form, no + or spaces, as wa.me wants it
  const mail = `<a href="mailto:${EMAIL}" dir="ltr">${EMAIL}</a>`;
  const wa = `<a href="https://wa.me/${WHATSAPP}" target="_blank" rel="noopener noreferrer" dir="ltr">+90 548 866 5458</a>`;
  const ext = (href, text) => `<a href="${href}" target="_blank" rel="noopener noreferrer">${text}</a>`;

  const en = {
    tabs: { help: "Help", faq: "FAQ", about: "About", contact: "Contact", privacy: "Privacy", terms: "Terms" },
    help: `
      <h2>How to use Hiring Tracker</h2>
      <p class="sub">Four steps, and you can come back to any of them.</p>
      <ol class="info-steps">
        <li><b>Add your CV.</b> Upload a PDF or Word file, or paste the text. You can also skip it and add it later. With "Remember my CV" on, it stays in this browser.</li>
        <li><b>Find jobs.</b> Type a job title, and a country or city if you like, then press Search. Use the filters for remote, job type, level, date and salary. Press a job to read it, Apply to open the employer's own page, or Save to keep it in My applications. "Save this search" keeps your search for next time.</li>
        <li><b>Write an application.</b> Paste a job link or the job text, pick English, Arabic or Turkish and a tone, then press "Write my application". You get a cover letter, stronger CV points, an email, the keywords to add and interview questions. Each part has a Copy button.</li>
        <li><b>Track it.</b> My applications lists every job you saved or wrote for. Change its status (applied, interview, offer, rejected), add notes, or export the list as a CSV file.</li>
      </ol>
      <h3>Good to know</h3>
      <ul class="info-list">
        <li>The Back button at the top of each screen, and your phone's back button, take you to the screen before.</li>
        <li>Press العربية at the top to use the app in Arabic.</li>
        <li>On a phone you can add Hiring Tracker to your home screen from the browser menu, and it opens like an app.</li>
        <li>Always read the letter before you send it, and change anything that isn't true for you.</li>
      </ul>`,
    faq: `
      <h2>Questions people ask</h2>
      <details open><summary>Is Hiring Tracker free?</summary><p>Yes. There's no sign-up and no payment.</p></details>
      <details><summary>Where do the jobs come from?</summary><p>From nine open job sites (Remotive, Himalayas, Jobicy, Remote OK, Arbeitnow, Hacker News, Working Nomads, Remote First Jobs and SmartRecruiters) and about 190 company career pages on Greenhouse, Lever, Ashby and Workable. Each job links to its own page.</p></details>
      <details><summary>Why don't I see jobs from LinkedIn, Wuzzuf or Bayt?</summary><p>Those sites don't offer an open way for other apps to list their jobs. Under your results, "Search the same on" opens the same search on LinkedIn, Indeed, Google Jobs, Glassdoor, Wuzzuf, Bayt and Naukrigulf.</p></details>
      <details><summary>Can I apply through Hiring Tracker?</summary><p>No. Apply opens the employer's or job site's own page, and you apply there.</p></details>
      <details><summary>Is my CV safe?</summary><p>Your CV stays in your browser. It's sent only when the AI needs it to write for you or suggest job titles, and we don't keep a copy. The Privacy page has the details.</p></details>
      <details><summary>Why did the AI not answer?</summary><p>The free AI has a daily limit and is sometimes busy. Wait a minute and press Try again. If it keeps failing, please tell us on the Contact page.</p></details>
      <details><summary>Why does a search say some sites aren't answering?</summary><p>A job site can be slow or busy for a while. You still get the jobs from every other site, and you can search again later.</p></details>
      <details><summary>Can I use it in Arabic?</summary><p>Yes. Press العربية at the top for the app, and choose Arabic when you write an application to get the letter in Arabic.</p></details>
      <details><summary>Does it work on my phone?</summary><p>Yes, in any modern browser. You can also add it to your home screen.</p></details>
      <details><summary>How do I delete my data?</summary><p>Open the Privacy page and press "Delete all my data". Clearing this site's data in your browser does the same.</p></details>`,
    about: `
      <h2>About Hiring Tracker</h2>
      <p class="sub">A free job search and application helper, in English and Arabic.</p>
      <p>Looking for a job means searching many sites, then writing a new cover letter for every one. Hiring Tracker puts that in one place: it searches open job sites and company career pages at once, ranks the jobs by how well they fit your CV, writes a letter for the job you pick, and keeps track of where you applied.</p>
      <p>It's made for job seekers everywhere, with Arabic built in from the start, and it stays free, with no sign-up.</p>
      <h3>Who made it</h3>
      <p>Hiring Tracker is built by Yaseen Abdelrhman, a software engineer. ${ext(PORTFOLIO, "See his portfolio and other projects")}.</p>
      <h3>How it's built</h3>
      <p>It runs on Cloudflare Workers, and the writing is done on Cloudflare Workers AI by Gemma, with Mistral and Llama as backups. The code is open on ${ext(REPO, "GitHub")}.</p>`,
    contact: `
      <h2>Contact and feedback</h2>
      <p class="sub">Found a problem, have a complaint, or an idea to make Hiring Tracker better? We read every message.</p>
      <h3>Write to us</h3>
      <p>Email ${mail} or message us on WhatsApp at ${wa}. Both are private, so they suit a complaint or anything personal.</p>
      <h3>Or use this form</h3>
      <form class="info-form" id="feedbackForm">
        <fieldset class="send-via">
          <legend>Send it by</legend>
          <label><input type="radio" name="fbVia" value="email" checked> Email</label>
          <label><input type="radio" name="fbVia" value="whatsapp"> WhatsApp</label>
        </fieldset>
        <label for="fbType">What is it about?</label>
        <select id="fbType">
          <option value="Problem">Something doesn't work</option>
          <option value="Complaint">A complaint</option>
          <option value="Idea">An idea or a request</option>
          <option value="Question">A question</option>
        </select>
        <label for="fbText">Your message</label>
        <textarea id="fbText" rows="5" maxlength="3000" placeholder="Tell us what happened, or what you'd like."></textarea>
        <p class="hint">This opens your email app or WhatsApp with your message ready, and you press send there. Nothing goes through Hiring Tracker.</p>
        <p class="err" id="fbErr" role="alert" hidden>Please write a few words first.</p>
        <div class="actions"><button type="submit" class="btn primary" id="fbSend">Open email</button></div>
      </form>`,
    privacy: `
      <h2>Your privacy</h2>
      <p class="sub">Hiring Tracker has no accounts, no ads and no tracking. Here is exactly what happens to your information.</p>
      <h3>What stays on your device</h3>
      <p>These are saved only in this browser, on this device, and are never uploaded to us:</p>
      <ul class="info-list">
        <li>your CV, if "Remember my CV on this device" is on</li>
        <li>your saved and written applications, their status and your notes</li>
        <li>your saved searches, filters, language and other settings</li>
      </ul>
      <h3>What is sent, and why</h3>
      <ul class="info-list">
        <li><b>Writing an application:</b> your CV text and the job post go to our server, which passes them to Cloudflare Workers AI to write your letter, CV points and email. The answer comes straight back to you. We don't save your CV or the answer.</li>
        <li><b>Job titles from your CV:</b> your CV text goes to Workers AI to suggest job titles and pick out your skills.</li>
        <li><b>Finding jobs:</b> your search words, the place you type and the list of skills found in your CV go to our server. Our server asks the job sites for jobs using your search words and place. Your CV itself is never sent to job sites. Results are kept for a short time so the same search is faster.</li>
        <li><b>Job links:</b> when you paste a link, our server opens that page to read the job text.</li>
        <li><b>Apply:</b> opens the job's own website. What you do there follows that site's privacy policy.</li>
      </ul>
      <h3>Who else is involved</h3>
      <ul class="info-list">
        <li><b>Cloudflare</b> runs the app and its AI. Like any website host, it keeps short technical logs for a few days, such as the address of each request (which includes your search words) and error messages. We use them only to fix problems.</li>
        <li><b>When you contact us</b> by email or WhatsApp, your message goes from your own email or WhatsApp account, and that service's own privacy rules apply. We use it only to answer you.</li>
        <li><b>Google Fonts</b> provides the app's fonts, so Google sees your IP address when the page loads.</li>
      </ul>
      <h3>Delete your data</h3>
      <p>This deletes everything Hiring Tracker saved in this browser: your CV, applications, notes, searches and settings.</p>
      <div class="actions"><button type="button" class="btn ghost danger" id="wipeBtn">Delete all my data</button></div>
      <p class="note">Last updated 24 December 2026.</p>`,
    terms: `
      <h2>Terms of use</h2>
      <p class="sub">Short and plain. By using Hiring Tracker you agree to these.</p>
      <ul class="info-list">
        <li><b>Free, as it is.</b> Hiring Tracker is a free personal project by Yaseen Abdelrhman. It's offered as it is, without any promise that it will always work or be available.</li>
        <li><b>Check the AI's writing.</b> Letters, CV points and emails are written by AI and can contain mistakes. Read them, correct them, and only send what is true about you. You're responsible for what you send.</li>
        <li><b>Jobs belong to their sites.</b> Job listings come from other websites and employers. We don't check them and can't promise they are accurate, still open or genuine. Never pay anyone to get a job, and be careful with any listing that asks for money or private details.</li>
        <li><b>No job guarantee.</b> Hiring Tracker helps you search and write. It can't promise interviews or offers.</li>
        <li><b>Use it fairly.</b> Don't use it to break the law, to send spam, or to overload the app or the job sites with automated requests.</li>
        <li><b>Changes.</b> We may change or stop Hiring Tracker, and update these terms. The date below shows the latest version.</li>
      </ul>
      <p class="note">Last updated 24 December 2026.</p>`,
    appName: "Hiring Tracker",
    send: { email: "Open email", whatsapp: "Open WhatsApp" },
    topic: { Problem: "A problem", Complaint: "A complaint", Idea: "An idea", Question: "A question" },
  };

  const ar = {
    tabs: { help: "المساعدة", faq: "أسئلة شائعة", about: "من نحن", contact: "تواصل معنا", privacy: "الخصوصية", terms: "الشروط" },
    help: `
      <h2>كيف تستخدم متتبع التوظيف</h2>
      <p class="sub">أربع خطوات، ويمكنك الرجوع إلى أي منها في أي وقت.</p>
      <ol class="info-steps">
        <li><b>أضف سيرتك الذاتية.</b> ارفع ملف PDF أو Word، أو الصق النص. يمكنك أيضاً تخطّي هذه الخطوة وإضافتها لاحقاً. إذا فعّلت «احفظ سيرتي على هذا الجهاز» تبقى في هذا المتصفح.</li>
        <li><b>ابحث عن وظائف.</b> اكتب المسمى الوظيفي، والدولة أو المدينة إن أردت، ثم اضغط «بحث». استخدم الفلاتر للعمل عن بُعد ونوع الوظيفة والمستوى والتاريخ والراتب. اضغط على أي وظيفة لقراءتها، أو «قدّم» لفتح صفحة صاحب العمل، أو «حفظ» لإضافتها إلى طلباتي. و«احفظ هذا البحث» يحفظ بحثك للمرة القادمة.</li>
        <li><b>اكتب طلب تقديم.</b> الصق رابط الوظيفة أو نصها، واختر العربية أو الإنجليزية أو التركية والأسلوب، ثم اضغط «اكتب طلبي». تحصل على خطاب تقديم ونقاط أقوى لسيرتك ورسالة بريد والكلمات المفتاحية وأسئلة المقابلة، ولكل جزء زر نسخ.</li>
        <li><b>تابع طلباتك.</b> في «طلباتي» تجد كل وظيفة حفظتها أو كتبت لها. غيّر حالتها (تم التقديم، مقابلة، عرض، مرفوض)، وأضف ملاحظات، أو صدّر القائمة كملف CSV.</li>
      </ol>
      <h3>معلومات مفيدة</h3>
      <ul class="info-list">
        <li>زر «رجوع» أعلى كل شاشة، وزر الرجوع في هاتفك، يعيدانك إلى الشاشة السابقة.</li>
        <li>اضغط English في الأعلى لاستخدام التطبيق بالإنجليزية.</li>
        <li>على الهاتف يمكنك إضافة متتبع التوظيف إلى الشاشة الرئيسية من قائمة المتصفح، فيفتح كتطبيق.</li>
        <li>اقرأ الخطاب دائماً قبل إرساله، وعدّل أي شيء لا ينطبق عليك.</li>
      </ul>`,
    faq: `
      <h2>أسئلة شائعة</h2>
      <details open><summary>هل متتبع التوظيف مجاني؟</summary><p>نعم، بدون تسجيل وبدون أي دفع.</p></details>
      <details><summary>من أين تأتي الوظائف؟</summary><p>من تسعة مواقع وظائف مفتوحة (Remotive وHimalayas وJobicy وRemote OK وArbeitnow وHacker News وWorking Nomads وRemote First Jobs وSmartRecruiters)، ومن نحو 190 صفحة توظيف لشركات على Greenhouse وLever وAshby وWorkable. كل وظيفة لها رابط إلى صفحتها الأصلية.</p></details>
      <details><summary>لماذا لا أرى وظائف من لينكدإن أو وظّف أو بيت؟</summary><p>هذه المواقع لا تتيح للتطبيقات الأخرى عرض وظائفها. تحت النتائج تجد «ابحث عن نفس الوظيفة في»، وهي تفتح نفس البحث في لينكدإن وIndeed وGoogle Jobs وGlassdoor ووظّف وبيت وNaukrigulf.</p></details>
      <details><summary>هل يمكنني التقديم من خلال متتبع التوظيف؟</summary><p>لا. زر «قدّم» يفتح صفحة صاحب العمل أو موقع الوظيفة، وتقدّم من هناك.</p></details>
      <details><summary>هل سيرتي الذاتية آمنة؟</summary><p>سيرتك تبقى في متصفحك، ولا تُرسل إلا عندما يحتاجها الذكاء الاصطناعي ليكتب لك أو ليقترح مسميات وظيفية، ولا نحتفظ بنسخة منها. التفاصيل في صفحة الخصوصية.</p></details>
      <details><summary>لماذا لم يردّ الذكاء الاصطناعي؟</summary><p>للذكاء الاصطناعي المجاني حدّ يومي، وقد يكون مشغولاً أحياناً. انتظر دقيقة واضغط «حاول مرة أخرى». وإذا استمرت المشكلة أخبرنا من صفحة التواصل.</p></details>
      <details><summary>لماذا يظهر أن بعض المواقع لا تستجيب؟</summary><p>قد يكون موقع الوظائف بطيئاً أو مشغولاً لبعض الوقت. تحصل مع ذلك على وظائف كل المواقع الأخرى، ويمكنك البحث مرة أخرى لاحقاً.</p></details>
      <details><summary>هل يمكنني استخدامه بالعربية؟</summary><p>نعم. اضغط English أو العربية في الأعلى لتغيير لغة التطبيق، واختر العربية عند كتابة الطلب لتحصل على الخطاب بالعربية.</p></details>
      <details><summary>هل يعمل على الهاتف؟</summary><p>نعم، في أي متصفح حديث، ويمكنك إضافته إلى الشاشة الرئيسية.</p></details>
      <details><summary>كيف أحذف بياناتي؟</summary><p>افتح صفحة الخصوصية واضغط «احذف كل بياناتي». ومسح بيانات هذا الموقع من متصفحك يؤدي إلى نفس النتيجة.</p></details>`,
    about: `
      <h2>عن متتبع التوظيف</h2>
      <p class="sub">مساعد مجاني للبحث عن الوظائف والتقديم عليها، بالعربية والإنجليزية.</p>
      <p>البحث عن عمل يعني التنقل بين مواقع كثيرة، ثم كتابة خطاب تقديم جديد لكل وظيفة. يجمع متتبع التوظيف ذلك في مكان واحد: يبحث في مواقع الوظائف المفتوحة وصفحات توظيف الشركات معاً، ويرتب الوظائف حسب مناسبتها لسيرتك، ويكتب خطاباً للوظيفة التي تختارها، ويتابع أين قدّمت.</p>
      <p>صُنع للباحثين عن عمل في كل مكان، والعربية فيه من البداية، ويبقى مجانياً وبدون تسجيل.</p>
      <h3>من صنعه</h3>
      <p>صنع متتبع التوظيف ياسين عبد الرحمن، مهندس برمجيات. ${ext(PORTFOLIO, "اطّلع على موقعه الشخصي ومشاريعه الأخرى")}.</p>
      <h3>كيف بُني</h3>
      <p>يعمل على Cloudflare Workers، وتتم الكتابة على Cloudflare Workers AI بنموذج Gemma، مع Mistral وLlama كبدائل. والكود متاح على ${ext(REPO, "GitHub")}.</p>`,
    contact: `
      <h2>تواصل معنا</h2>
      <p class="sub">وجدت مشكلة، أو لديك شكوى، أو فكرة تجعل متتبع التوظيف أفضل؟ نقرأ كل رسالة.</p>
      <h3>راسلنا</h3>
      <p>راسلنا على ${mail} أو على واتساب ${wa}. كلاهما خاص، لذلك يناسبان الشكاوى أو أي أمر شخصي.</p>
      <h3>أو استخدم هذا النموذج</h3>
      <form class="info-form" id="feedbackForm">
        <fieldset class="send-via">
          <legend>أرسلها عبر</legend>
          <label><input type="radio" name="fbVia" value="email" checked> البريد الإلكتروني</label>
          <label><input type="radio" name="fbVia" value="whatsapp"> واتساب</label>
        </fieldset>
        <label for="fbType">موضوع رسالتك</label>
        <select id="fbType">
          <option value="Problem">شيء لا يعمل</option>
          <option value="Complaint">شكوى</option>
          <option value="Idea">فكرة أو طلب</option>
          <option value="Question">سؤال</option>
        </select>
        <label for="fbText">رسالتك</label>
        <textarea id="fbText" rows="5" maxlength="3000" placeholder="أخبرنا بما حدث، أو بما تريده."></textarea>
        <p class="hint">يفتح هذا تطبيق البريد أو واتساب وفيه رسالتك جاهزة، ثم تضغط إرسال هناك. لا يمر شيء عبر متتبع التوظيف.</p>
        <p class="err" id="fbErr" role="alert" hidden>اكتب بضع كلمات أولاً.</p>
        <div class="actions"><button type="submit" class="btn primary" id="fbSend">افتح البريد</button></div>
      </form>`,
    privacy: `
      <h2>خصوصيتك</h2>
      <p class="sub">متتبع التوظيف بدون حسابات وبدون إعلانات وبدون تتبّع. هذا بالضبط ما يحدث لمعلوماتك.</p>
      <h3>ما يبقى على جهازك</h3>
      <p>تُحفظ هذه فقط في هذا المتصفح على هذا الجهاز، ولا تُرفع إلينا أبداً:</p>
      <ul class="info-list">
        <li>سيرتك الذاتية، إذا كان خيار «احفظ سيرتي على هذا الجهاز» مفعّلاً</li>
        <li>الطلبات التي حفظتها أو كتبتها، وحالتها وملاحظاتك</li>
        <li>عمليات البحث المحفوظة والفلاتر واللغة وبقية الإعدادات</li>
      </ul>
      <h3>ما يُرسل، ولماذا</h3>
      <ul class="info-list">
        <li><b>عند كتابة طلب:</b> يُرسل نص سيرتك وإعلان الوظيفة إلى خادمنا، الذي يمررهما إلى Cloudflare Workers AI لكتابة الخطاب ونقاط السيرة والرسالة. تعود النتيجة إليك مباشرة، ولا نحفظ سيرتك ولا النتيجة.</li>
        <li><b>المسميات الوظيفية من سيرتك:</b> يُرسل نص سيرتك إلى Workers AI لاقتراح مسميات وظيفية واستخراج مهاراتك.</li>
        <li><b>عند البحث عن وظائف:</b> تُرسل كلمات البحث والمكان الذي تكتبه وقائمة المهارات المستخرجة من سيرتك إلى خادمنا. يسأل خادمنا مواقع الوظائف باستخدام كلمات البحث والمكان فقط، ولا تُرسل سيرتك نفسها إلى مواقع الوظائف أبداً. تُحفظ النتائج لوقت قصير ليصبح نفس البحث أسرع.</li>
        <li><b>روابط الوظائف:</b> عندما تلصق رابطاً، يفتح خادمنا تلك الصفحة ليقرأ نص الوظيفة.</li>
        <li><b>زر «قدّم»:</b> يفتح موقع الوظيفة نفسه، وما تفعله هناك تحكمه سياسة الخصوصية لذلك الموقع.</li>
      </ul>
      <h3>من يشارك أيضاً</h3>
      <ul class="info-list">
        <li><b>Cloudflare</b> تشغّل التطبيق والذكاء الاصطناعي. وكأي جهة استضافة، تحتفظ بسجلات تقنية قصيرة لبضعة أيام، مثل عنوان كل طلب (ويتضمن كلمات بحثك) ورسائل الأخطاء. نستخدمها فقط لإصلاح المشاكل.</li>
        <li><b>عند التواصل معنا</b> بالبريد أو واتساب، تُرسل رسالتك من حسابك أنت، وتنطبق عليها قواعد الخصوصية لتلك الخدمة. نستخدمها فقط للرد عليك.</li>
        <li><b>Google Fonts</b> توفّر خطوط التطبيق، لذلك ترى Google عنوان IP الخاص بك عند تحميل الصفحة.</li>
      </ul>
      <h3>احذف بياناتك</h3>
      <p>يحذف هذا كل ما حفظه متتبع التوظيف في هذا المتصفح: سيرتك وطلباتك وملاحظاتك وعمليات البحث والإعدادات.</p>
      <div class="actions"><button type="button" class="btn ghost danger" id="wipeBtn">احذف كل بياناتي</button></div>
      <p class="note">آخر تحديث: 24 ديسمبر 2026.</p>`,
    terms: `
      <h2>شروط الاستخدام</h2>
      <p class="sub">مختصرة وواضحة. باستخدامك متتبع التوظيف فأنت توافق عليها.</p>
      <ul class="info-list">
        <li><b>مجاني وكما هو.</b> متتبع التوظيف مشروع شخصي مجاني من ياسين عبد الرحمن، ويُقدَّم كما هو، دون أي وعد بأنه سيعمل أو سيكون متاحاً دائماً.</li>
        <li><b>راجع ما يكتبه الذكاء الاصطناعي.</b> الخطابات ونقاط السيرة والرسائل يكتبها الذكاء الاصطناعي وقد تحتوي على أخطاء. اقرأها وصحّحها، ولا ترسل إلا ما هو صحيح عنك. أنت مسؤول عمّا ترسله.</li>
        <li><b>الوظائف تخص مواقعها.</b> إعلانات الوظائف تأتي من مواقع وأصحاب عمل آخرين. لا نراجعها ولا نضمن أنها صحيحة أو ما زالت متاحة أو حقيقية. لا تدفع أبداً لأحد مقابل وظيفة، واحذر من أي إعلان يطلب مالاً أو بيانات خاصة.</li>
        <li><b>لا ضمان للوظيفة.</b> يساعدك متتبع التوظيف في البحث والكتابة، لكنه لا يضمن مقابلات أو عروض عمل.</li>
        <li><b>استخدمه بعدل.</b> لا تستخدمه لمخالفة القانون أو لإرسال رسائل مزعجة أو لإثقال التطبيق أو مواقع الوظائف بطلبات آلية.</li>
        <li><b>التغييرات.</b> قد نغيّر متتبع التوظيف أو نوقفه، أو نحدّث هذه الشروط. التاريخ أدناه يبيّن آخر نسخة.</li>
      </ul>
      <p class="note">آخر تحديث: 24 ديسمبر 2026.</p>`,
    appName: "متتبع التوظيف",
    send: { email: "افتح البريد", whatsapp: "افتح واتساب" },
    topic: { Problem: "مشكلة", Complaint: "شكوى", Idea: "فكرة", Question: "سؤال" },
  };

  globalThis.HT_INFO = { en, ar, REPO, EMAIL, WHATSAPP };
})();
