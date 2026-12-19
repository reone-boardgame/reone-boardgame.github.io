document.addEventListener("DOMContentLoaded", function() {
    const $ = (id) => document.getElementById(id);

    const fortunes = {
        '大吉': [
            '何をしても追い風が吹く一日。迷ったら大胆な一手を選んで吉。',
            '思いがけない幸運が舞い込む予感。勝負どころを逃さないこと。',
            '周りの人とのつながりが力になる日。誘いには乗ってみて。',
            '直感が冴えわたる日。最初にひらめいた答えがいちばんの正解。'
        ],
        '中吉': [
            'こつこつ積み重ねたことが実を結ぶ日。焦らず一歩ずつ。',
            '小さな工夫が大きな成果に。いつもと違う手を試してみて。',
            '人の話をよく聞くと良い流れに乗れる日。',
            '後半に運が上向く日。序盤でつまずいても気にしないこと。'
        ],
        '小吉': [
            'ささやかな楽しみが心を満たす日。身近な人との時間を大切に。',
            '無理をせず、ゆったり構えるほど良いことが起こる日。',
            '整理整頓が運を呼ぶ日。机の上を片づけてみて。',
            'ちょっとした親切が、めぐりめぐって自分に返ってくる日。'
        ],
        '吉': [
            '穏やかに過ごせる日。新しいことは少しずつ始めると吉。',
            '笑顔が幸運の鍵。楽しむ気持ちを忘れずに。',
            '一息つくことで次の道が見えてくる日。',
            '素直な気持ちで向き合うと、物事がすっと進む日。'
        ]
    };

    const gameMessages = [
        '今日のあなたの運気を、いちばん引き出してくれる一作です。',
        'この運勢の日にこそ遊んでほしい、とっておきのゲームです。',
        '気の合う仲間と囲めば、さらに運が開けるはず。',
        'ふと手に取ったこのゲームが、今日の良いめぐり合わせに。',
        '今日の幸運のお供に、ぜひ遊んでみてください。'
    ];

    const pick = (list) => list[Math.floor(Math.random() * list.length)];

    // トップページの作品スライダーから作品一覧を読み取る
    const worksPromise = fetch('../index.html')
        .then((res) => res.ok ? res.text() : Promise.reject(res.status))
        .then((html) => {
            const doc = new DOMParser().parseFromString(html, 'text/html');
            const works = new Map();
            doc.querySelectorAll('.slide-track a[href^="works/"]').forEach((a) => {
                const href = a.getAttribute('href');
                const img = a.querySelector('img');
                if (!img || works.has(href)) return;
                works.set(href, {
                    url: '../' + href,
                    image: '../' + img.getAttribute('src'),
                    name: img.getAttribute('alt')
                });
            });
            return [...works.values()];
        })
        .catch(() => []);

    const tube = $('tube');
    const stick = $('stick');
    const drawButton = $('drawButton');

    function showResult(number, works) {
        const fortuneName = pick(Object.keys(fortunes));
        $('resultNumber').textContent = '第' + number + '番';
        $('fortuneName').textContent = fortuneName;
        $('fortuneMessage').textContent = pick(fortunes[fortuneName]);

        if (works.length > 0) {
            const work = pick(works);
            $('gameLink').href = work.url;
            $('gameButton').href = work.url;
            $('gameImage').src = work.image;
            $('gameImage').alt = work.name;
            $('gameName').textContent = work.name;
            $('gameMessage').textContent = pick(gameMessages);
            $('gameSection').hidden = false;
        } else {
            $('gameSection').hidden = true;
        }

        $('startScreen').hidden = true;
        $('resultScreen').hidden = false;
        window.scrollTo(0, 0);
    }

    function draw() {
        drawButton.disabled = true;
        const number = Math.floor(Math.random() * 100) + 1;
        $('stickNumber').textContent = '第' + number + '番';
        stick.classList.remove('out');
        tube.classList.add('shake');

        const shaken = new Promise((resolve) => setTimeout(resolve, 1300));
        Promise.all([shaken, worksPromise]).then(([, works]) => {
            tube.classList.remove('shake');
            stick.classList.add('out');
            setTimeout(() => {
                showResult(number, works);
                drawButton.disabled = false;
            }, 1100);
        });
    }

    drawButton.addEventListener('click', draw);

    $('againButton').addEventListener('click', function() {
        stick.classList.remove('out');
        $('resultScreen').hidden = true;
        $('startScreen').hidden = false;
    });

    $('closeButton').addEventListener('click', function() {
        window.parent.postMessage('closeGameModal', '*');
    });
});
