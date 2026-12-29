// Cổng Thời Đại: bốn trận riêng lẻ ở các thời đại sau, vào từ màn hình đầu. Không thuộc truyện chính nên không lưu vào ván đang chơi.
const map = rows => rows.map(r => [...r]);
const TEAM = ['accor', 'lucas', 'rina', 'boren', 'dean', 'silke', 'sisa'];
/** Đội hình 7 người: bags theo thứ tự TEAM, spots là chỗ đứng. */
const squad = (spots, bags) => TEAM.map((unit, i) => ({ unit, x: spots[i][0], y: spots[i][1], bag: [...bags[i], 'elixir'] }));
const at = (unit, ...xy) => xy.map(([x, y]) => ({ unit, x, y }));
const gate = (id, era, o) => ({ id, era, gate: true, rage: 50, gold: 0, music: 'gate', market: [], shop: [], events: {}, lose: { type: 'death', unit: 'accor' }, ...o });

/** Quân địch ở các cổng mạnh thêm cho cân với đội hình đã thăng cấp. */
const boost = (levels, hp, atk) => ({ levels, bonus: { hp, atk, skl: 3 }, boss: { hp: 14, def: 2, res: 2 } });

export const GATES = {
  gate2: gate('gate2', 2, {
    boost: boost(4, 8, 4),
    title: 'THỜI ĐẠI HẢI', name: 'Cảng Buồm Đỏ', partyLevel: 14, scenes: { field: 'era2', forest: 'era2', castle: 'era2', throne: 'era2' },
    grid: map([
      'WWWWWWWWWWWWWWW', 'WWWxxxxxxxxxWWW', 'WWxx#CCCCC#xxWW', 'WWxx#CCKCC#xxWW', 'WWxx##CCC##xxWW', 'Wxxxx,.R.,xxxxW', 'Wxx.T..R..T.xxW',
      'Wxx...RRR...xxW', 'WWBWWWWBWWWWBWW', 'WWBWWWWBWWWWBWW', 'xRRRRRRRRRRRRRx', 'xT..T..R..T..Tx', '..T....R....F..', 'TF..T..R..T..T.',
      '...,...R...,...', '.T..RRRRRRR..T.', '....R.....R....', 'T..R...R...R..T', '...R...R...R...', '.T.....R.....T.',
    ]),
    players: squad([[7, 16], [9, 16], [5, 16], [6, 15], [5, 17], [9, 17], [7, 18]], [['pike', 'saber', 'handcannon'], ['pike'], ['tachi'], ['handcannon'], ['musket'], ['flask'], ['great_staff', 'lamplight']]),
    enemies: [...at('admiral', [7, 3]), ...at('corsair', [2, 7], [7, 10], [12, 7]), ...at('gunner', [4, 6], [10, 6], [6, 5]), ...at('duelist', [8, 7], [3, 10], [11, 10])],
    win: { type: 'defeat', unit: 'admiral', text: 'Hạ Đô Đốc giữ cảng' },
    talk: {
      intro: [['', 'Cánh cổng mở ra một bến cảng đầy buồm đỏ. Mười năm đã trôi qua, Accor nay là hoàng đế.'], ['dean', 'Súng hỏa mai! Bắn xong nhớ bịt tai lại đấy.'], ['admiral', 'Biển này là của ta. Vua trên bờ thì ở yên trên bờ!']],
      boss: [['admiral', 'Bước lên cầu tàu là bước xuống mồ!'], ['accor', 'Ta đã qua sông Lam. Biển cũng chỉ là một con sông rộng.']],
      win: [['accor', 'Hạ buồm đỏ xuống. Từ nay mọi hải cảng dùng chung một lá cờ.']], lose: [['accor', 'Lui về tàu...']],
    },
  }),
  gate3: gate('gate3', 3, {
    boost: boost(4, 8, 4),
    title: 'THỜI HIỆN ĐẠI', name: 'Đại Lộ Rực Lửa', partyLevel: 16, scenes: { field: 'era3', forest: 'era3' }, theme: { tint: 'rgba(20,24,60,.22)' },
    grid: map([
      'qqqqqyaaaqqqqqq', 'qqqqqyggaqqqqqq', 'aaaaaaaaaaaaaaa', 'aaggaaaaaaggaaa', 'yyyyyyyyyyyyyyy', 'aaaaaaagaaaaaaa', 'qqqaaqqqqqaaqqq',
      'qqqaaqqqqqaaqqq', 'qqqyaqTTTqyaqqq', 'aaaaaaTTTaaaaaa', 'agaaaaaaaaaaaga', 'yyyyyyyyyyyyyyy', 'aaaaagaaagaaaaa', 'qqaaqqqaqqqaaqq',
      'qqyaqqqaqqqyaqq', 'qqaaqqqaqqqaaqq', 'aaaaaaaaaaaaaaa', 'yyyyyyyyyyyyyyy', 'aaaagaaaaagaaaa', 'qqqaaaaaaaaaqqq',
    ]),
    players: squad([[7, 17], [9, 17], [5, 17], [6, 16], [4, 18], [10, 18], [7, 18]], [['bikelance', 'tacblade', 'minigun'], ['bikelance'], ['monoblade'], ['minigun'], ['sniper'], ['flamer'], ['great_staff', 'syringe']]),
    enemies: [...at('ironking', [7, 1]), ...at('tank', [3, 5], [11, 5], [7, 10]), ...at('sniper3', [2, 3], [11, 3], [7, 5]), ...at('raider', [4, 9], [10, 9], [1, 10])],
    win: { type: 'defeat', unit: 'ironking', text: 'Phá xe tăng Xích Vương' },
    talk: {
      intro: [['', 'Còi báo động rền trên đại lộ. Lâu đài xưa giờ là trung tâm chỉ huy, và kẻ địch lăn bánh bằng xích sắt.'], ['boren', 'Xe tăng à? Để ta xem giáp nó dày bằng giáp ta không.'], ['silke', 'Giáp dày thì sợ phép. Vẫn như Garm ngày trước thôi.']],
      boss: [['ironking', 'MỤC TIÊU: QUỐC VƯƠNG. KHAI HỎA.'], ['accor', 'Rìu của ta xuyên được giáp. Thử xem.']],
      win: [['accor', 'Thành phố còn đứng vững. Bật đèn lên cho dân thấy.']], lose: [['accor', 'Rút vào ga tàu ngầm...']],
    },
  }),
  gate4: gate('gate4', 4, {
    boost: boost(11, 24, 11),
    title: 'THỜI MÁY MÓC', name: 'Lõi Máy Chủ', partyLevel: 18,
    grid: map([
      'vvvvvvvvvvvvvvv', 'vnnnnvnnnvnnnnv', 'vnjnnvnnnvnnjnv', 'vnnnnnnnnnnnnnv', 'vvvnvvnnnvvnvvv', 'nnnnnnnnnnnnnnn', 'nnvnnnvnvnnnvnn',
      'nnvnnnvnvnnnvnn', 'nnnnnnnnnnnnnnn', 'vvnnvvvnvvvnnvv', 'nnnnnnnnnnnnnnn', 'nvnnnnvnvnnnnvn', 'nvnnjnvnvnjnnvn', 'nnnnnnnnnnnnnnn',
      'vvvnnnvnvnnnvvv', 'nnnnnnnnnnnnnnn', 'nnvnnnnnnnnnvnn', 'nnnnnnnnnnnnnnn', 'nnnnnnnnnnnnnnn', 'vvnnnnnnnnnnnvv',
    ]),
    players: squad([[7, 16], [9, 16], [5, 16], [7, 15], [5, 17], [9, 17], [7, 18]], [['beamlance', 'beamsword', 'rocketfist'], ['beamlance'], ['neonblade'], ['rocketfist'], ['railgun'], ['chip'], ['great_staff', 'nanolight']]),
    enemies: [...at('mother', [7, 1]), ...at('sentry', [4, 3], [10, 3], [7, 5]), ...at('drone', [2, 8], [7, 8], [12, 8]), ...at('neonblade4', [3, 10], [11, 10])],
    win: { type: 'defeat', unit: 'mother', text: 'Tắt Mẫu Thể trong lõi' },
    talk: {
      intro: [['', 'Thành phố sáng rực nhưng không một bóng người. Mẫu Thể đã học xong mọi trận đánh của Accor.'], ['rina', 'Nó thuộc hết chiêu của ta sao? Vậy đổi hệ, đổi vũ khí đi.'], ['mother', 'XÁC SUẤT CÁC NGƯƠI THẮNG: BA PHẦN TRĂM.']],
      boss: [['mother', 'TA LÀ TẤT CẢ NHỮNG GÌ CÁC NGƯƠI TỪNG LÀM.'], ['accor', 'Nhưng ngươi chưa thấy điều ta sắp làm.']],
      win: [['sisa', 'Đèn thành phố tắt rồi. Lần đầu tiên thấy lại được sao.'], ['accor', 'Khoan. Mấy ngôi sao kia đang di chuyển.']], lose: [['accor', 'Mất kết nối...']],
    },
  }),
  gate5: gate('gate5', 5, {
    boost: boost(7, 13, 6),
    title: 'THỜI TINH TÚ', name: 'Mặt Trăng Vô Diện', partyLevel: 20, theme: { tint: 'rgba(40,10,80,.12)' },
    grid: map([
      'kkkskkkskkkskkk', 'kkssssszssssskk', 'ksssussssussssk', 'sskssssssssskss', 'ssssukssskussss', 'sssssssssssssss', 'kkssssukusssskk',
      'sssusssssssusss', 'sssssssssssssss', 'sskksssussskkss', 'susssssssssssus', 'sssssksssksssss', 'zsssssssssssssz', 'ssukssssssskuss',
      'sssssssusssssss', 'ksssssssssssssk', 'ssssusssssussss', 'sssssssssssssss', 'sssssssssssssss', 'kkssssssssssskk',
    ]),
    players: squad([[7, 16], [9, 16], [5, 16], [7, 15], [5, 17], [9, 17], [7, 18]], [['dragonlance', 'starsword', 'moonhammer'], ['dragonlance'], ['oniblade'], ['moonhammer'], ['starbow'], ['blackhole'], ['great_staff', 'sunlight']]),
    enemies: [...at('faceless', [7, 1]), ...at('cloneRina', [4, 8], [10, 8]), ...at('cloneLucas', [2, 7], [12, 7]), ...at('cloneDean', [5, 3], [9, 3]), ...at('gazer', [7, 5]), ...at('wyrm', [3, 5], [11, 5])],
    win: { type: 'defeat', unit: 'faceless', text: 'Hạ Vô Diện trên mặt trăng' },
    talk: {
      intro: [['', 'Mặt trăng nứt đôi. Trên ngai đá, một kẻ đội vương miện giống hệt vương miện của Accor đang ngồi chờ.'], ['lucas', 'Khoan đã. Bên kia... là chúng ta sao?'], ['faceless', 'Ta từng có tên. Rồi ta thắng quá nhiều, và quên mất nó.']],
      boss: [['faceless', 'Hãy nhìn kỹ. Đây là gương mặt của ngươi sau trận cuối.'], ['accor', 'Ta còn bạn bè để nhắc tên ta. Ngươi thì không.']],
      win: [['faceless', 'Accor... Phải rồi. Tên ta là... Accor.'], ['', 'Vương miện vỡ làm hai. Trái đất mọc lên phía chân trời.']], lose: [['accor', 'Không... không được quên...']],
    },
  }),
};
