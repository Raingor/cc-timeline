(() => {
    'use strict';

    const year = 2026;
    const chapters = [
        {
            month: 3, name: '三月', title: '从一句「你好」开始', stories: [1, 4],
            text: '3 月 24 日，二狗 App 把原本不认识的两个人配到了一起。几天后，我们坐在一家特调店里，吹着夜风聊彼此的故事。那晚没发生什么轰轰烈烈的事，只是话越聊越多，也开始期待下一次见面。',
            photo: [4, 0, '特调店的两杯饮品', '那晚的两杯特调']
        },
        {
            month: 4, name: '四月', title: '沙漏留给你，喜欢说出口', stories: [9, 10],
            text: '4 月 11 日，我带着一只沙漏去见你。想让你发呆的时候有流沙可以看，也想亲口说出那句喜欢。后来去陈村看兰花，那是我们第一次以情侣的身份一起出门。',
            photo: [9, 0, '桌上的沙漏与手写纸条', '表白那天']
        },
        {
            month: 5, name: '五月', title: '伞太小，刚好挨得很近', stories: [31, 46],
            text: '说好买一把大伞，结果还是得两个人挤着走。那天绕进一家店吃雪糕，雨也就没那么讨厌了。到了月底，我第一次正式和你家人吃饭，出门前有点紧张，也有点开心。',
            photo: [31, 1, '慢顿顿的店内一角', '雨天躲进「慢顿顿」']
        },
        {
            month: 6, name: '六月', title: '等回家，再拆这封信', stories: [57],
            text: '离开前，你把手写信交给我，说回家再看。于是我一路把好奇带回广州，洗完澡才一字一句读起来。信封上连我的工作和接你的车都画进去了，原来这些小事你也都记着。',
            photo: [57, 0, 'CC 手绘的信封', '寄给小叶，不用邮票']
        },
        {
            month: 7, name: '七月', title: '三个月，和一张搞怪大头照', stories: [88, 85],
            text: '7 月 11 日，距离那次表白刚好三个月。我们拍了一串大头照，在 Chiikawa 相框里换着做搞怪表情。同一天既有认真说的心里话，也有笑得没顾上摆好的姿势。',
            photo: [85, 0, '拿在手里的 Chiikawa 相框大头照', '相纸上的我们']
        },
        {
            month: 8, name: '八月', title: '给 CC 的第一场生日派对', stories: [101, 118],
            text: '把庆祝提前到周末，和家人一起吃饭、等蛋糕上场。我偷偷准备了一束自嘲熊主题的花。这个月末，我们又冒雨跑去顺德吃烧鸡——庆祝的日子值得记，临时起意的一顿饭也值得记。',
            photo: [101, 0, '生日聚餐准备的礼物与花束', '蛋糕上场之前']
        },
        {
            month: 9, name: '九月', title: '轮到你给我藏惊喜', stories: [120, 124],
            text: '下班时，你带来一个书包和一只大袋子，说回去再拆。到农历生日那天，我又收到一份特别的礼物：我们走过的那些日子，被你用 AI 做成了一格一格的漫画。看到熟悉的场景重现，才发现我们已经攒了这么多故事。',
            photo: [120, 0, '提前收到的生日礼物书包', '下班路上收到的惊喜']
        },
        {
            month: 10, name: '十月', title: '五天，594 公里', stories: [133, 137],
            text: '假期原想去惠州，后来改道江门。一路经过海边、老街、台山塔和开平碉楼，最后到顺德和家人吃饭。月底又去了深圳湾，沿着海走、边走边聊，走到有点累才折返。比起把目的地走完，我更喜欢和你一起在路上的感觉。',
            photo: [125, 0, '从车内望向去台山路上的绿树与蓝天', '去台山的路上']
        },
        {
            month: 11, name: '十一月', title: '把周末留给散步和夜景', stories: [146],
            text: '十一月的周末，没走太远。就在金沙洲散散步、找点好吃的，入夜再去看江边和万象城的灯。一起做这些寻常小事，也能攒下一整天想回看的画面。',
            photo: [146, 3, '江边的建筑灯光倒映在水面', '江边入夜以后']
        },
        {
            month: 12, name: '十二月', title: '从两个人，到一张大合照', stories: [149, 151],
            text: '12 月 4 日，双方家长第一次在小榄见面。去接家人的路上我还怕冷场，坐到饭桌上，大家已经自然地聊起来了。下午下了小雨，我们还是逛完了菊花展，傍晚在门口拍下大合照。',
            photo: [149, 0, '两家人在菊花展的合照', '菊花展门口的全家合照']
        }
    ];

    const status = document.getElementById('recap-status');
    if (typeof timelineData === 'undefined') {
        status.textContent = '暂时读不到年度回忆，请刷新后再试。';
        return;
    }

    const matchDate = (date) => date.match(/^(\d{4})年(\d{1,2})月(?:(\d{1,2})日)?/);
    const memories = timelineData.filter(({ date }) => Number(matchDate(date)?.[1]) === year);
    const byId = new Map(memories.map((memory) => [memory.id, memory]));
    const template = document.getElementById('chapter-template');
    const list = document.getElementById('chapter-list');
    const index = document.getElementById('month-index');
    const pad = (number) => String(number).padStart(2, '0');

    chapters.forEach((chapter, i) => {
        const fragment = template.content.cloneNode(true);
        const number = pad(chapter.month);
        const id = `month-${number}`;
        const heading = fragment.querySelector('h3');
        fragment.querySelector('li').id = id;
        fragment.querySelector('.chapter-marker').textContent = number;
        fragment.querySelector('.chapter-month').textContent = `第 ${pad(i + 1)} 章 / ${chapter.name}`;
        heading.id = `${id}-title`;
        heading.textContent = chapter.title;
        fragment.querySelector('article').setAttribute('aria-labelledby', heading.id);
        fragment.querySelector('.chapter-story').textContent = chapter.text;

        const storyLinks = fragment.querySelector('.story-links');
        chapter.stories.forEach((storyId) => {
            const memory = byId.get(storyId);
            if (!memory) return;
            const item = document.createElement('li');
            const link = document.createElement('a');
            link.href = `index.html#memory-${memory.id}`;
            link.textContent = `${memory.date.replace(`${year}年`, '').trim()} · ${memory.title.trim()}`;
            item.appendChild(link);
            storyLinks.appendChild(item);
        });
        storyLinks.hidden = !storyLinks.childElementCount;

        const [photoId, photoIndex, alt, caption] = chapter.photo;
        const photo = byId.get(photoId)?.images.filter((path) => /^images\/.+\.webp$/i.test(path))[photoIndex];
        if (photo) {
            const image = fragment.querySelector('img');
            image.src = photo;
            image.alt = alt;
            fragment.querySelector('figcaption').textContent = caption;
        } else {
            fragment.querySelector('figure').remove();
        }
        list.appendChild(fragment);

        const monthLink = document.createElement('a');
        monthLink.href = `#${id}`;
        monthLink.textContent = `${chapter.month}月`;
        index.appendChild(monthLink);
    });

    const firstDate = memories.map(({ date }) => matchDate(date)).filter((date) => date?.[3])
        .map(([, , month, day]) => `${pad(month)}.${pad(day)}`).sort()[0];
    document.getElementById('month-total').textContent = `${chapters.length} 个月`;
    document.getElementById('memory-total').textContent = `${memories.length} 条`;
    document.getElementById('first-date').textContent = firstDate || '—';
    document.querySelector('.year-notes').hidden = false;
    index.hidden = false;
    status.hidden = true;

    if (/^#month-\d{2}$/.test(location.hash)) {
        document.getElementById(location.hash.slice(1))?.scrollIntoView();
    }
})();
