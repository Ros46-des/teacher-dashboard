const SECRET_CODE = "Shku52Zf45";

// ==========================================
// 1. ОТРИМАННЯ ЕЛЕМЕНТІВ З HTML
// ==========================================
const loginScreen = document.getElementById("login-screen");
const mainContent = document.getElementById("main-content");
const passwordInput = document.getElementById("password-input");
const loginBtn = document.getElementById("login-btn");
const logoutBtn = document.getElementById("logout-btn");
const errorMessage = document.getElementById("error-message");

const quoteBox = document.getElementById("quote-box");
const quoteText = document.getElementById("quote-text");

const addBtn = document.getElementById("add-btn"); 
const deleteBtn = document.getElementById("delete-btn");
const addModal = document.getElementById("add-modal");
const saveLinkBtn = document.getElementById("save-link-btn");
const cancelLinkBtn = document.getElementById("cancel-link-btn");
const newLinkTitle = document.getElementById("new-link-title");
const newLinkUrl = document.getElementById("new-link-url");
const newLinkIcon = document.getElementById("new-link-icon");
const workspaceGrid = document.getElementById("workspace-grid");

let isDeleteMode = false;

// ==========================================
// 2. ЛОГІКА ВХОДУ ТА ВИХОДУ
// ==========================================
loginBtn.addEventListener("click", function() {
    if (passwordInput.value === SECRET_CODE) {
        loginScreen.classList.add("hidden");
        mainContent.classList.remove("hidden");
        errorMessage.classList.add("hidden");
        quoteBox.classList.add("hidden"); // Ховаємо цитату всередині хабу
        clearInterval(quoteInterval); 
        passwordInput.value = ""; 
        loadSavedLinks(); 
    } else {
        errorMessage.classList.remove("hidden");
    }
});

passwordInput.addEventListener("keypress", function(event) {
    if (event.key === "Enter") loginBtn.click();
});

logoutBtn.addEventListener("click", function() {
    mainContent.classList.add("hidden");
    loginScreen.classList.remove("hidden");
    showRandomQuote(true); // Миттєво показуємо цитату при виході
    startQuoteTimer();
});


// ==========================================
// 3. СТВОРЕННЯ НОВИХ ЯРЛИКІВ (МОДАЛЬНЕ ВІКНО)
// ==========================================
addBtn.addEventListener("click", () => {
    addModal.classList.remove("hidden");
});

cancelLinkBtn.addEventListener("click", () => {
    addModal.classList.add("hidden");
    newLinkTitle.value = "";
    newLinkUrl.value = "";
});

saveLinkBtn.addEventListener("click", () => {
    const title = newLinkTitle.value.trim();
    const url = newLinkUrl.value.trim();
    const icon = newLinkIcon ? newLinkIcon.value : "fas fa-star";

    if (title !== "" && url !== "") {
        const newLink = { id: Date.now(), title: title, url: url, icon: icon };
        saveLinkToStorage(newLink);
        createGridItem(newLink);
        cancelLinkBtn.click();
    } else {
        alert("Будь ласка, заповніть обидва поля!");
    }
});


// ==========================================
// 4. СІТКА, ВИДАЛЕННЯ ТА ПЕРЕТЯГУВАННЯ
// ==========================================
function createGridItem(link) {
    const a = document.createElement("a");
    a.href = link.url;
    a.target = "_blank";
    a.className = "grid-item dynamic-link";
    a.dataset.id = link.id; 
    a.draggable = true; 

    a.innerHTML = `
        <div class="delete-badge"><i class="fas fa-times"></i></div>
        <i class="${link.icon || 'fas fa-star'}" style="color: #007bff;"></i>
        <span>${link.title}</span>
    `;

    // Блокуємо клік по посиланню, якщо ми в режимі видалення
    a.addEventListener("click", (e) => {
        if (isDeleteMode) e.preventDefault(); 
    });

    // Видалення ярлика
    const deleteBadge = a.querySelector(".delete-badge");
    deleteBadge.addEventListener("click", (e) => {
        e.preventDefault();
        e.stopPropagation(); 
        a.remove(); 
        removeLinkFromStorage(link.id); 
    });

    // Початок перетягування
    a.addEventListener("dragstart", () => {
        if(isDeleteMode) return;
        a.classList.add("dragging");
    });

    // Кінець перетягування
    a.addEventListener("dragend", () => {
        a.classList.remove("dragging");
        updateStorageOrder();
    });

    workspaceGrid.appendChild(a);
}

// Кнопка перемикання режиму видалення
deleteBtn.addEventListener("click", () => {
    isDeleteMode = !isDeleteMode;
    workspaceGrid.classList.toggle("delete-mode-active", isDeleteMode);
    
    if (isDeleteMode) {
        deleteBtn.innerHTML = `<i class="fas fa-check"></i> Готово`;
        deleteBtn.style.backgroundColor = "#28a745";
    } else {
        deleteBtn.innerHTML = `<i class="fas fa-trash"></i> Видалити ярлик`;
        deleteBtn.style.backgroundColor = ""; 
    }
});

// Дозволяємо кидати елементи в сітку
workspaceGrid.addEventListener("dragover", (e) => {
    e.preventDefault();
    const draggable = document.querySelector(".dragging");
    if(!draggable) return;

    const afterElement = getDragAfterElement(workspaceGrid, e.clientX);
    if (afterElement == null) {
        workspaceGrid.appendChild(draggable);
    } else {
        workspaceGrid.insertBefore(draggable, afterElement);
    }
});

// Математика для Drag & Drop
function getDragAfterElement(container, x) {
    const draggableElements = [...container.querySelectorAll('.dynamic-link:not(.dragging)')];
    return draggableElements.reduce((closest, child) => {
        const box = child.getBoundingClientRect();
        const offset = x - box.left - box.width / 2;
        if (offset < 0 && offset > closest.offset) {
            return { offset: offset, element: child }
        } else {
            return closest;
        }
    }, { offset: Number.NEGATIVE_INFINITY }).element;
}


// ==========================================
// 5. РОБОТА З ПАМ'ЯТТЮ (LOCALSTORAGE)
// ==========================================
function saveLinkToStorage(link) {
    let links = JSON.parse(localStorage.getItem("myHubLinks")) || [];
    links.push(link);
    localStorage.setItem("myHubLinks", JSON.stringify(links));
}

function removeLinkFromStorage(id) {
    let links = JSON.parse(localStorage.getItem("myHubLinks")) || [];
    links = links.filter(link => link.id != id);
    localStorage.setItem("myHubLinks", JSON.stringify(links));
}

function updateStorageOrder() {
    let newLinksArray = [];
    const elements = workspaceGrid.querySelectorAll(".dynamic-link");
    
    elements.forEach(el => {
        const id = el.dataset.id;
        const title = el.querySelector("span").innerText;
        const url = el.href;
        const icon = el.querySelector("i:not(.fa-times)").className; 
        newLinksArray.push({ id: id, title: title, url: url, icon: icon });
    });
    
    localStorage.setItem("myHubLinks", JSON.stringify(newLinksArray));
}

function loadSavedLinks() {
    workspaceGrid.innerHTML = ""; 
    let links = JSON.parse(localStorage.getItem("myHubLinks")) || [];
    links.forEach(link => createGridItem(link));
}


// ==========================================
// 6. БЛОК ЦИТАТ (Всі 68 штук)
// ==========================================
const ukrainianQuotes = [
    { text: "Робиш - не бійся. Боїшся - не роби. Якщо зробив - не жалій.", author: "Чингісхан" },
    { text: "Важкі часи роблять сильних людей; Сильні люди роблять легкі часи; Легкі часи роблять слабких людей; Слабкі люди роблять важкі часи.", author: "Шейх Дубаїв" },
    { text: "Мій Бог мене рабом не називає.", author: "Святослав Ігорович" },
    { text: "Ми не підкорюєм землі. Ми підкорюєм серця.", author: "Мухамед Аль-Фатих" },
    { text: "Народ ніколи не винен, Винен полководець.", author: "Хаджи-Давуд" },
    { text: "Боїшся - не говори, Сказав - не бійся.", author: "Імам Шаміль" },
    { text: "Ми найдемо дорогу, але якщо нам це не вдасться, ми збудуємо її самі.", author: "Ганібал Барка" },
    { text: "Не в силі Бог, а в правді.", author: "Олександр Невський" },
    { text: "Ніколи не залишай живим того, хто зробив тобі добро, щоб не залишатися в боргу.", author: "Чингісхан" },
    { text: "Земля знищує слабаків (які по ній ходять), а розумні знищують землю.", author: "Халід Ібн Валід" },
    { text: "Війна закінчується тоді, коли помер останній солдат.", author: "Олександр Суворов" },
    { text: "Чим більше ти маєш, із тим більшою жадністю ти прямуєш до того, чого в тебе не має.", author: "Олександр Македонський" },
    { text: "Є два важелі управління людьми – перший - це особиста вигода, другий - це гроші.", author: "Наполеон Бонапарт" },
    { text: "Прийшов, побачив, переміг.", author: "Юлій Цезар" },
    { text: "Я прийму цей бій, навіть, якщо він буде останній.", author: "Султан-Мут" },
    { text: "Сміється із шраму той, хто ран не мав.", author: "Вільям Шекспір" },
    { text: "Зрада це лише справа часу.", author: "Кардинал Рішельє" },
    { text: "Ви ніколи не перетнете океан, якщо не наважитесь втратити берег з виду.", author: "Христофор Колумб" },
    { text: "Свобода нічого не варта, якщо вона не включає в себе свободу помилятися.", author: "Махатма Ганді" },
    { text: "Або ви керуєте вашим днем, або день управляє вами.", author: "Джим Рон" },
    { text: "Якщо бажаєш, щоб світ змінився, - сам стань цією зміною.", author: "Махатма Ганді" },
    { text: "Слабкий ніколи не прощає. Прощення - ознака сильного.", author: "Махатма Ганді" },
    { text: "Принцип «око за око» може зробити весь світ сліпим.", author: "Махатма Ганді" },
    { text: "Доля жінки - володарювати, доля чоловіка - панувати, тому що володарює пристрасть, а править розум.", author: "Іммануїл Кант" },
    { text: "Треба вчити не думок, а міркувати.", author: "Іммануїл Кант" },
    { text: "Уміння ставити розумні запитання вже є важлива ознака розуму і проникливості.", author: "Іммануїл Кант" },
    { text: "Чим розумніша людина, тим легше вона признає себе дурнем.", author: "Альберт Ейнштейн" },
    { text: "Ніколи не помиляється той, хто нічого не робить.", author: "Теодор Рузвельт" },
    { text: "Найбільш непрості люди, ті які тільки хочуть здаватись простими.", author: "Лев Толстой" },
    { text: "Ми знаходимося тут, щоб внести свій вклад в цей світ. Інакше навіщо ми тут?", author: "Стів Джобс" },
    { text: "Завдання лідера в тому, щоб було більше лідерів, а не тих хто за ними слідує.", author: "Ралф Нейдер" },
    { text: "Слова мов лист: якщо рясний - дарма шукають під ним плодів, бо їх нема.", author: "Александр Поп" },
    { text: "Сп'яніти можна від краплини знань. Коли ж наповниш келих без вагань і вип'єш до останку все, до дна, - протверезієш ти від знань вина.", author: "Александр Поп" },
    { text: "Знання сильніші за владу.", author: "Семюел Джонсон" },
    { text: "Божевільний той, хто прагне проміняти певність на невизначеність.", author: "Семюел Джонсон" },
    { text: "Знання велика сила! Карлик на плечах велетня бачить далі за нього.", author: "Невідомий" },
    { text: "Вважати метафору доказом, потік марнослів'я джерелом істини, а себе оракулом - ця помилка властива всім нам.", author: "Поль Валері" },
    { text: "Твоїх погроз я не боюся, Касій. Вони, як марний вітер, пролітають мимо, мене-бо захищає честь моя.", author: "Вільям Шекспір" },
    { text: "Боягузливий друг гірше ворога, тому-що ворога побоюєшся, а на друга сподіваєшся.", author: "Невідомий" },
    { text: "Одні народжуються великими, іншим для величі потрібен поштовх.", author: "Невідомий" },
    { text: "Не посоромимо землі Руської.", author: "Князь Святослав" },
    { text: "Мертві сорому не знають.", author: "Князь Святослав" },
    { text: "Не тим любий, що хороший, а тим хороший, що любий.", author: "Англійська приказка" },
    { text: "Не бреши близьким, адже правда виясниться, а довіра зникне.", author: "Невідомий" },
    { text: "Урок буде повторюватись, допоки ти його не засвоїш.", author: "Невідомий" },
    { text: "Колись ти обов'язково опинишся в тому місці, в той час, і міліони доріг зійдуться в одній точці.", author: "Невідомий" },
    { text: "З отвращеніем читая жизнь мою, я трепещу, і проклинає, і горька жалуюсь.", author: "Олександр Пушкін" },
    { text: "Узнаю коней ретивьх по каким-то их таврам, юношей влюбленних, узнаю по их глазам.", author: "Олександр Пушкін" },
    { text: "Невже можна стати чужими, після стількох одкровень.", author: "Достоєвський" },
    { text: "Для кожного хто тебе знає, ти різний.", author: "Антон Чехов" },
    { text: "Як можна поважати людину, яка добивається того, чого не має, а те, що має, не цінує.", author: "Вільям Шекспір" },
    { text: "Вогонь запеклих не пече.", author: "Тарас Шевченко" },
    { text: "Те що сталося одного разу може більше ніколи не статися. Але те, що сталося двічі, неодмінно станеться й утретє.", author: "Арабське прислів'я" },
    { text: "Сенсація створюється для того, щоб тривати п'ятнадцять хвилин.", author: "Американський актор" },
    { text: "Плисти - необхідно, жити - не обов'язково.", author: "Мета життя конкістадорів" },
    { text: "Книжка пишеться сама, автор лише розміщує її на папері.", author: "Невідомий" },
    { text: "Ми вже підкорили енергію вітру, морів, сонця. Але той день, коли людина володіє енергією любові, значитиме не менше, ніж відкриття вогню.", author: "Тейяр де Шарден" },
    { text: "Кров без любові викупить не може.", author: "Леся Українка" },
    { text: "Навіщо говорити там, де треба діяти.", author: "Богдан Хмельницький" },
    { text: "Посередність і безликість - найкращий вибір. Будеш його дотримуватись - проживеш життя без особливих турбот.", author: "Невідомий" },
    { text: "Як сказав персидський мудрець, любов - це хвороба, якої ніхто не хоче позбутися. Вражений нею не спішить видужувати; він страждає, але не бажає зцілення.", author: "Персидський мудрець" },
    { text: "Найважливішим досвідом людини є той, у якому вона доходить до крайнощів.", author: "Маркіз де Сад" },
    { text: "Суспільство стає великим тоді, коли старі люди садять дерева, знаючи, що не посидять в їхній тіні.", author: "Грецька приказка" },
    { text: "Як шкода, що природа зробила з тебе одну людину: матеріалу вистачило б і на праведника, і на негідника.", author: "Йоганн Вольфганг Ґете" },
    { text: "Якщо смерті не відвернути, то який сенс її боятися.", author: "Невідомий" },
    { text: "Є люди без яких світ буде краще, та ми їх не вбиваємо - це і відрізняє нас від тварин.", author: "Невідомий" },
    { text: "Крикни — почує кожен, прошепчи — почує найближчий, і тільки люблячий почує про що ти мовчиш…", author: "Невідомий" },
    { text: "Нікого не любити - це найбільший дар, що робить тебе непереможним, тому що нікого не люблячи, ти позбавляєшся найстрашнішого болю.", author: "Адольф Гітлер" },
    { text: "Отож коли не хочеш, щоб дім побудували, заховай цвяхи і дошки. Коли не хочеш, щоб людина стала нещасною через політику, не давай їй змоги роздивитися проблему з двох боків. Хай бачить лише один бік, а ще ліпше - жодного.", author: "Рей Бредбері («451 градус за Фаренгейтом»)" },
    { text: "Коли людині 17 років, вона знає все. Та коли вона у 27 сім знає все, то їй так і залишилося 17.", author: "Рей Бредбері («Кульбабове вино»)" },
    { text: "У певну хвилину свого існування ми втрачаємо контроль над своїм життям і ним починає керувати доля. Такою є найбільша брехня в світі.", author: "Пауло Коельйо («Алхімік»)" },
    { text: "Найбільший дурень той, хто має трохи розуму.", author: "Рей Бредбері («451 градус за Фаренгейтом»)" },
    { text: "Важко визначити мить народження дружби. Коли по краплині наповнюєш посудину, буває одна, остання, яка переповнює її, й рідина переливається через вінця; Отак серед багатьох добрих вчинків є якийсь, що переповнює серце.", author: "Рей Бредбері («451 градус за Фаренгейтом»)" },
    { text: "Ми живемо за таких часів, коли навіть квіти намагаються живитися теж квітами, замість пити дощову вологу і соки родючого ґрунту.", author: "Рей Бредбері («451 градус за Фаренгейтом»)" },
    { text: "Не чекайте порятунку від кого одного. Створюйте самотужки засоби порятунку, - і якщо втопитеся, то принаймні знатимете, що пливли до берега.", author: "Рей Бредбері («451 градус за Фаренгейтом»)" },
    { text: "Зрада - це удар якого ти не чекаєш.", author: "Пауло Коельйо («Алхімік»)" },
    { text: "Страх перед стражданням є гіршим, аніж саме страждання.", author: "Пауло Коельйо («Алхімік»)" },
    { text: "Є дві тяжкі для людини задачі: вгадай, коли почати, і знай, коли закінчити.", author: "Пауло Коельйо («Заїр»)" },
    { text: "Енергія ненависті безплідна. Енергія прощення, виражена мовою любові, здатна змінити все твоє життя.", author: "Пауло Коельйо («Заїр»)" },
    { text: "Бережи час відпущений тобі на цьому світі, пам'ятай, що Господь прощав, і ти прости.", author: "Пауло Коельйо («Заїр»)" },
    { text: "Хоч як це прикро визнавати, але немає такого місця на землі, де золото не скеровувало б кинджал убивці.", author: "Майн Рід («Вершник без голови»)" },
    { text: "Кажуть, рани сердець, що не знайшли взаємності в коханні, добре виліковує час, а ще краще - розлука. Та ні час, ні розлука не можуть погамувати нападів туги за втраченим коханням і заспокоїти серце, в якому назавжди лишилася болісна порожнеча.", author: "Майн Рід («Вершник без голови»)" },
    { text: "Я одразу зрозуміла, що це та сама сеньйорита, чесноти якої ви так люб'язно мені змалювали.", author: "Майн Рід («Вершник без голови»)" },
    { text: "А коли так, то я відав би половину свого життя за те, щоб побачити вас у руках п'яних індіанців, а другу половину - за те, щоб врятувати вас із небезпеки.", author: "Майн Рід («Вершник без голови»)" },
    { text: "Я зважую думки на шальці мого гніву, а вчинки на шальці моєї люті.", author: "Невідомий" },
    { text: "Кожній людині в житті щастить тричі: Вперше із батьками. Вдруге із вчителем. Втретє коли вона виходить заміж.", author: "Невідомий" },
    { text: "Абсолютної свободи не існує: є лише свобода вибору, але зробивши вибір, відразу стаєш заручником свого рішення.", author: "Пауло Коельйо («Заїр»)" },
    { text: "Найвища ціль в життя - допомога людям.", author: "Невідомий" },
    { text: "Якщо це й неправда, то дуже добре продумана.", author: "Італійське прислів'я" },
    { text: "Не ти в цьому винна. Винен Всевишній, що наділив тебе такою вродою, або ж диявол, який надав мені побачити її.", author: "Майн Рід («Вершник без голови»)" },
    { text: "Повагу придумали для того, щоб скривати пусте місце, на якому повинна бути любов.", author: "Лев Толстой («Анна Кареніна»)" },
    { text: "Життя коротке - або занадто довге - для того, щоб я могла дозволити собі розкіш прожити його так погано.", author: "Пауло Коельйо («11 хвилин»)" },
    { text: "Розум відкрив боротьбу за існування і закон, потребуючий того, щоб душити всіх, хто може завадити виконанню моїх бажань. Це висновок розуму. А любити другого розум не міг відкрити, тому-що це нерозумно.", author: "Лев Толстой («Анна Кареніна»)" },
    { text: "Зруйнувати - думав він. – А вибудувати? Ненавидіти. Чи можу я інакше? Самої лише ненависті недостатньо. Для життя потрібно більше, ніж ненависть.", author: "Еріх Марія Ремарк («Іскра життя»)" },
    { text: "Бач, якщо ти весь час годуватимеш собаку картоплею, а тоді покладеш йому шматок м’яса, то він однаково схопить м’ясо, бо це у нього в крові. А якщо ти даси людині шматочок влади, то вона зробить те саме - схопить той шматочок.", author: "Еріх Марія Ремарк («На Західному фронті без змін»)" },
    { text: "Нам було по 18 років, ми тільки починали любити життя і світ, а нам довелося стріляти в них. Перший снаряд влучив в наше серце. Нас вже відрізано від справжньої діяльності, від прагнень, від прогресу. Ми вже не віримо в них: ми віримо у війну.", author: "Еріх Марія Ремарк («На Західному фронті без змін»)" },
    { text: "Адже ми тільки й уміємо, що грати в карти, лаятись та воювати. Небагато для двадцяти років – і забагато для двадцяти років.", author: "Еріх Марія Ремарк («На Західному фронті без змін»)" },
    { text: "Я знаю, що ми були ще зовсім юні, але без тебе все втратило сенс. Я був злий. Я тонув. Тому відмовився від пристрасті, бо пристрасть у мені згасла.", author: "Тіллі Коул («Тисяча пам'ятних поцілунків»)" },
    { text: "Не буває великих проблем. Бувають лише маленькі люди.", author: "Лоран Гунель («Бог завжди подорожує інкогніто»)" }
];


// ==========================================
// 7. ЛОГІКА ЦИТАТ (Анімація та позиція)
// ==========================================
let quoteInterval; 

function setRandomPosition() {
    const windowWidth = window.innerWidth;
    const windowHeight = window.innerHeight;
    const boxWidth = 320; 
    const boxHeight = 150;
    
    if (windowWidth < 600 || windowHeight < 400) {
        quoteBox.style.left = "10px";
        quoteBox.style.top = "10px";
        return;
    }

    const avoidXMin = windowWidth / 2 - 200;
    const avoidXMax = windowWidth / 2 + 200;
    const avoidYMin = windowHeight / 2 - 200;
    const avoidYMax = windowHeight / 2 + 200;

    let randomX, randomY;
    let isOverlapping = true;
    let attempts = 0; 

    while (isOverlapping && attempts < 100) {
        randomX = Math.floor(Math.random() * (windowWidth - boxWidth));
        randomY = Math.floor(Math.random() * (windowHeight - boxHeight));

        const overlapsX = (randomX + boxWidth > avoidXMin) && (randomX < avoidXMax);
        const overlapsY = (randomY + boxHeight > avoidYMin) && (randomY < avoidYMax);

        if (!(overlapsX && overlapsY)) {
            isOverlapping = false; 
        }
        attempts++;
    }
    quoteBox.style.left = `${randomX}px`;
    quoteBox.style.top = `${randomY}px`;
}

// Задаємо плавність анімації
quoteBox.style.transition = "opacity 0.5s ease-in-out";

function showRandomQuote(isFirstLoad = false) {
    if (!loginScreen.classList.contains("hidden")) {
        quoteBox.classList.remove("hidden"); // Обов'язково показуємо елемент
        
        if (isFirstLoad) {
            const randomQuote = ukrainianQuotes[Math.floor(Math.random() * ukrainianQuotes.length)];
            quoteText.innerText = `"${randomQuote.text}" \n— ${randomQuote.author}`;
            setRandomPosition();
            quoteBox.style.opacity = "1";
        } else {
            quoteBox.style.opacity = "0"; // Плавно ховаємо
            
            setTimeout(() => {
                const randomQuote = ukrainianQuotes[Math.floor(Math.random() * ukrainianQuotes.length)];
                quoteText.innerText = `"${randomQuote.text}" \n— ${randomQuote.author}`;
                setRandomPosition();
                quoteBox.style.opacity = "1"; // Плавно показуємо
            }, 500);
        }
    }
}

function startQuoteTimer() {
    clearInterval(quoteInterval);
    quoteInterval = setInterval(() => showRandomQuote(false), 10000);
}

quoteBox.addEventListener("click", () => {
    showRandomQuote(false); 
    startQuoteTimer(); 
});

window.onload = () => {
    showRandomQuote(true); 
    startQuoteTimer();
};
