// Các đoạn phim kể chuyện. Chỉ ghép cảnh nền và nhân vật có sẵn, xem cách chiếu ở states/FilmState.js.
// Mỗi cảnh: bg = cảnh nền; pan = hướng máy quay lia (điểm ảnh); light = màu phủ cảnh; fx = hiệu ứng; sfx = tiếng lúc vào cảnh; text = lời dẫn (tối đa 4 dòng, 36 chữ mỗi dòng).
// Nhân vật: { who: bộ hình battle_*, x, y, to: đi tới x này, run: chạy, pose, flip, mode: đổi màu, out/in: mờ đi / hiện dần, lag: chờ bao nhiêu nhịp }.
// `loop`: lời thay thế ở Vòng lặp 2. `when`: chỉ chiếu khi lựa chọn của người chơi khớp.
const DARK = '#0a0c18', GROUND = 176;
const at = (who, x, more = {}) => ({ who, x, y: GROUND, ...more });
const friends = (more = {}) => [at('paladin', 40, more), at('mage', 82, more), at('lord', 122, more), at('cleric', 162, more), at('archer', 202, { flip: true, ...more })];

export const FILMS = {
  opening: {
    title: 'ĐÊM MẤT NƯỚC', music: 'crypt',
    shots: [
      { bg: 'chapel', pan: [14, 0], light: 'rgba(20,0,50,.35)', fx: ['ember#b070ff'], sfx: 'void', cast: [at('lich', 120, { mode: DARK, in: 60 })],
        text: 'Ba trăm năm trước, một vị vua đổi cả vương quốc lấy sự bất tử. Từ đêm đó, ở phương nam, sương không bao giờ tan.' },
      { bg: 'swamp', pan: [-16, 0], light: 'rgba(10,20,40,.3)', fx: ['fog'], cast: [at('wolf', 280, { to: 150, flip: true, mode: DARK }), at('skeleton', 330, { to: 200, flip: true, mode: DARK }), at('zombie', 250, { to: 80, flip: true, mode: DARK, lag: 30 })],
        text: 'Mùa thu năm nay, sương tràn khỏi đầm lầy. Nó đi qua làng nào thì sáng ra làng ấy không còn tiếng gà.' },
      { bg: 'castle', pan: [10, 6], light: 'rgba(60,8,16,.62)', fx: ['ember#ffb040', 'fire'], sfx: 'boom', shake: 26, music: 'siege', cast: [at('general_red', 300, { to: 168, flip: true }), at('archer_red', 330, { to: 214, flip: true }), at('great_lord', 66, { mode: DARK, out: 300, pose: 'hurt_0' })],
        text: 'Rồi Garm dẫn quân theo màn sương mà tới. Cửa ải sông Lam cháy suốt một đêm. Đức vua ngã xuống giữa cầu, tay vẫn chắn lối.' },
      { bg: 'throne', pan: [0, 12], light: 'rgba(8,10,40,.45)', fx: ['dust'], music: 'moon', cast: [at('lord', -20, { to: 104, lag: 20 })],
        text: 'Chiếc ngai trống đúng một đêm. Người kế vị là Accor, chưa từng ra trận. Khi nhận thanh kiếm của cha, tay cậu run.' },
      { bg: 'night', pan: [12, 0], fx: ['ember#ffc060', 'stars'], cast: friends(),
        text: 'Bốn người bạn không hỏi gì cả. Họ ngồi xuống bên đống lửa, rồi cãi nhau xem hôm nay ai nấu cơm.' },
      { bg: 'field', pan: [-18, 0], light: 'rgba(255,150,60,.22)', fx: ['ray'], sfx: 'rise', music: 'finale', cast: [at('cavalier', -110, { to: 60, run: true }), at('lord_horse', -40, { to: 150, run: true })],
        text: 'Rạng sáng, họ lên đường ra sông Lam. Một đám trẻ, mấy lá cờ rách, và một lời hứa: lấy lại từng ngọn đèn.' },
      { bg: 'forest', era: 5, pan: [6, 0], light: 'rgba(5,8,30,.6)', fx: ['fog', 'eyes'], sfx: 'void', music: 'moon', cast: [at('era5_foe', 120, { mode: DARK, in: 80, out: 420 })],
        text: 'Không ai thấy kẻ đeo mặt nạ đứng dưới tán cây, nhìn theo họ rất lâu, như nhìn một thứ mình từng có.', loop: 'Lần này Accor quay đầu lại. Cậu nhìn thẳng vào tán cây tối, và kẻ đeo mặt nạ lùi một bước.' },
      { card: 'ẢI SƯƠNG', sub: 'Phần 1: Vua cứu nước', sfx: 'heavy', shake: 12 },
    ],
  },
  dawn: {
    title: 'SƯƠNG TAN', music: 'title',
    shots: [
      { bg: 'swamp', pan: [16, 0], fx: ['fogout'], sfx: 'chime', text: 'Màn sương ba trăm tuổi rút đi trong một buổi sáng. Dưới đáy đầm lộ ra những mái nhà, những cái giếng, một chiếc xích đu.' },
      { bg: 'field', pan: [-14, 0], light: 'rgba(255,190,90,.18)', fx: ['ray'], music: 'finale', cast: friends(), text: 'Dân các làng ra đồng, ngơ ngác nhìn bóng của mình dưới nắng. Có đứa bé lên bảy lần đầu biết trời màu xanh.' },
      { bg: 'night', pan: [0, 14], light: 'rgba(5,8,40,.35)', fx: ['stars', 'wander'], music: 'moon', sfx: 'void', text: 'Đêm ấy cũng là đêm đầu tiên bầu trời không còn gì che chắn. Rất xa, có thứ gì đó vừa quay đầu lại.' },
    ],
  },
  crown: {
    title: 'ĐÊM ĐĂNG QUANG', music: 'finale',
    shots: [
      { bg: 'throne', pan: [0, 14], light: 'rgba(255,190,80,.14)', fx: ['dust'], sfx: 'win', cast: [at('halberd', 24), ...friends().map((c, i) => ({ ...c, x: 66 + i * 38 }))], text: 'Accor lên ngôi với một bên giáp còn móp. Dean huýt sáo giữa lễ. Boren khóc to nhất rồi đổ tại khói nến.' },
      { bg: 'dungeon', pan: [10, 0], light: 'rgba(0,4,20,.35)', fx: ['dust'], when: ['chancellor', 'spare'], music: 'moon', cast: [at('cultist', 150, { flip: true }), at('lord', 78)], text: 'Trong ngục, Mạc Sầu đọc nốt cuốn nhật ký cho Accor nghe. Đọc tới trang cuối, ông gấp sách lại và xin một ngọn nến nữa.' },
      { bg: 'dungeon', pan: [10, 0], light: 'rgba(0,4,20,.55)', fx: ['dust'], when: ['chancellor', 'kill'], music: 'moon', cast: [at('lord', 110)], text: 'Không còn ai đọc nốt cuốn nhật ký cho cậu. Accor ngồi một mình với nó tới khi nến tắt, và không kể với ai điều mình thấy.' },
      { bg: 'night', pan: [-14, 6], fx: ['stars', 'wander'], sfx: 'void', cast: [at('lord', 120)], text: 'Nửa đêm, vị vua mới trốn ra đồng đếm sao như hồi nhỏ. Đếm lần nào cũng thừa ra một ngôi.' },
    ],
  },
  lucas: {
    title: 'CHỖ TRỐNG BÊN ĐỐNG LỬA', music: 'moon',
    shots: [
      { bg: 'era2', era: 2, pan: [-14, 0], light: 'rgba(120,20,0,.28)', fx: ['ember#ff8040'], cast: [at('era2_accor', 70, {}), at('era2_lucas_sword', 170, { flip: true })], text: 'Hồi nhỏ hai người đẽo chung một cây thương. Lucas giữ phần cán, Accor giữ phần mũi, hẹn khi nào lớn thì ghép lại.' },
      { bg: 'night', era: 2, pan: [16, 0], light: 'rgba(5,8,40,.3)', fx: ['stars'], sfx: 'step', cast: [at('era2_lucas', 150, { to: 330, run: true, lag: 40 })], text: 'Trước khi trời sáng, Lucas dắt ngựa qua trại thật khẽ. Cậu dừng trước lều Accor đúng một hơi thở, rồi đi.' },
      { bg: 'ship', era: 2, pan: [0, 10], light: 'rgba(40,60,110,.3)', fx: ['snow'], cast: [at('era2_accor', 150)], text: 'Accor đứng ở mũi tàu tới trưa. Cả hạm đội biết vì sao, và không một ai dám nói cho hoàng đế nghe.' },
    ],
  },
  silke: {
    title: 'MỘT NGÀN NĂM CỦA SILKE', music: 'moon',
    shots: [
      { bg: 'dungeon', era: 2, pan: [10, 0], light: 'rgba(0,10,40,.35)', fx: ['dust'], cast: [at('era2_silke', 120)], text: '"Ngày thứ nhất. Cửa hầm chỉ khóa được từ bên ngoài. Tớ không nói với họ. Họ sẽ cãi nhau mất."' },
      { bg: 'era2', era: 2, pan: [-12, 0], fx: ['snow'], cast: [at('era2_silke', 80)], text: '"Năm thứ sáu mươi. Ấn giữ tớ không già đi. Người thợ rèn cuối cùng còn nhớ mặt Accor vừa mất sáng nay."' },
      { bg: 'era3', era: 3, pan: [12, 0], fx: ['rain'], cast: [at('era3_silke', 150, { flip: true })], text: '"Năm thứ bảy trăm. Họ dạy trẻ con rằng cậu là bạo chúa. Tớ viết thư cãi lại. Họ in nhầm tên tớ."' },
      { bg: 'era4', era: 4, pan: [-12, 0], light: 'rgba(60,0,80,.2)', fx: ['ember#50f0e0'], cast: [at('era4_silke', 120)], text: '"Năm thứ chín trăm. Tớ xây một bộ óc để trông mọi người thay tớ. Nó hỏi: thế nào là yêu? Tớ bảo: là không cho ai ra ngoài."' },
      { bg: 'era4', era: 4, pan: [0, 12], light: 'rgba(10,0,40,.55)', fx: ['ember#ff70c0', 'glow'], sfx: 'rise', cast: [at('era4_silke', 120, { mode: 'white', out: 340 })], text: '"Hôm nay họ vẫn chưa dậy. Tớ buồn ngủ quá. Nếu bộ óc này mang tên tớ, nó sẽ quên giúp tớ chứ?"' },
      { card: 'MẸ', sub: 'Tên do lũ trẻ trong thành đặt', sfx: 'charge' },
    ],
  },
  fleet: {
    title: 'MÀN SƯƠNG THỨ HAI', music: 'moon',
    shots: [
      { bg: 'era4', era: 4, pan: [12, 0], fx: ['fogout'], sfx: 'chime', text: 'Màn sương máy tắt lúc nửa đêm. Người dân mở cửa sổ, và những đứa trẻ hỏi mấy chấm sáng trên kia là gì.' },
      { bg: 'era5', era: 5, pan: [0, 14], fx: ['stars', 'wander'], sfx: 'void', text: 'Một chấm sáng dừng lại. Sau một ngàn năm đi tìm, nó đã thấy thứ nó cần. Rồi nó tách ra làm hai. Làm bốn. Làm một nghìn.' },
      { bg: 'era5', era: 5, pan: [-10, 0], light: 'rgba(40,0,60,.4)', fx: ['meteor'], sfx: 'roar', shake: 30, music: 'siege', cast: [at('era5_foe', 120, { mode: DARK, in: 70 })], text: 'Trong con tàu lớn nhất, có người đứng dậy khỏi ngai. Người đó thì thầm bằng tiếng người, giọng run lên vì mừng: "Về nhà rồi."' },
    ],
  },
  shatter: {
    title: 'SỢI CHỈ THỪA', music: 'moon',
    shots: [
      { bg: 'field', pan: [12, 0], light: 'rgba(255,190,90,.2)', fx: ['ray'], sfx: 'chime', cast: friends(), text: 'Dù Accor đã chọn thế nào, câu chuyện cũng tới dòng cuối. Trang sách khép lại. Mọi người thở ra.' },
      { bg: 'night', pan: [0, 12], light: 'rgba(5,8,40,.4)', fx: ['stars', 'ember#ff80c0'], sfx: 'void', text: 'Nhưng mỗi lần vòng lặp quay, có một sợi chỉ thừa rơi lại. Một ngàn vòng là một ngàn sợi. Chúng tìm thấy nhau trong bóng tối.' },
      { bg: 'era5', era: 5, pan: [-12, 0], light: 'rgba(80,0,60,.4)', fx: ['ember#ff80c0', 'glow'], sfx: 'cast', cast: [at('era5_foe', 120, { mode: DARK, in: 90 })], text: 'Chúng quấn vào nhau thành một dáng người. Nó chỉ biết đúng một câu, học từ một vị vua: "Chỉ một lần nữa thôi."' },
      { bg: 'era4', era: 4, pan: [14, 0], light: 'rgba(255,60,120,.18)', fx: ['meteor'], sfx: 'boom', shake: 34, music: 'siege', cast: [at('cavalier', -60, { to: 90, run: true }), at('skeleton', 300, { to: 170, flip: true })], text: 'Nó khâu năm thời đại lại làm một, chỗ nào hở thì khâu chồng lên. Rồi nó lấy Ngày Mai, giấu đi, cho chắc.' },
      { card: 'PHẦN 2', sub: 'Ngày mai bị đánh cắp', sfx: 'heavy', shake: 12 },
    ],
  },
  thief: {
    title: 'CÔ GÁI TỪ NGÀY MAI', music: 'finale',
    shots: [
      { bg: 'forest', pan: [12, 0], light: 'rgba(255,220,140,.16)', fx: ['ray', 'dust'], sfx: 'chime', cast: [at('own_mai', 130)], text: 'Ở Ngày Mai có một cô bé tên Mai, lớn lên bằng chuyện kể của bà: bảy người bạn, một cây cầu, và ai nấu cơm.' },
      { bg: 'forest', pan: [-10, 0], light: 'rgba(60,0,60,.4)', fx: ['ember#ff80c0'], sfx: 'void', shake: 20, music: 'siege', cast: [at('own_mai', 130, { pose: 'hurt_0' })], text: 'Một buổi sáng, đường chân trời cuộn lại như cuộn vải. Bà đẩy Mai lên lưng rồng: "Đi tìm họ. Họ lì lắm."' },
      { bg: 'era5', era: 5, pan: [0, 14], fx: ['stars', 'meteor'], sfx: 'roar', cast: [at('own_mai', -40, { to: 150, run: true })], text: 'Mai bay ngược qua ngàn năm, vừa bay vừa khóc, vừa tập câu chào đầu tiên cho thật ngầu.' },
    ],
  },
  knot: {
    title: 'NÚT THẮT ĐẦU TIÊN', music: 'crypt',
    shots: [
      { bg: 'throne', pan: [0, 12], light: 'rgba(255,190,80,.16)', fx: ['dust'], cast: [at('mage_red', 120)], text: 'Ngày trước, có một vị vua trẻ không ngủ được. Dân ông vui lắm, và ông đếm từng ngày vui còn lại.' },
      { bg: 'chapel', pan: [10, 0], light: 'rgba(40,0,60,.35)', fx: ['shardlie', 'glow'], sfx: 'cast', cast: [at('mage_red', 168, { flip: true })], text: 'Trong mảnh sao, ông thấy ngày cuối cùng. Ông cầm một sợi chỉ, buộc hôm nay vào hôm qua, và siết thật chặt.' },
      { bg: 'swamp', pan: [-12, 0], fx: ['fog'], sfx: 'void', text: 'Đó là nút thắt đầu tiên. Mọi vòng lặp, mọi màn sương, mọi ngàn năm về sau đều treo trên một sợi chỉ ấy.' },
    ],
  },
  eve: {
    title: 'ĐÊM TRƯỚC NGÀY MAI', music: 'moon', titan: 'titan6',
    shots: [
      { bg: 'night', era: 5, pan: [12, 0], light: 'rgba(5,8,30,.2)', fx: ['ember#ffc060', 'stars'], cast: [at('lord', 60), at('era5_accor', 112), at('own_mai', 180, { flip: true })], text: 'Đống lửa cuối cùng. Accor trẻ hỏi: "Có đáng không? Tất cả những chuyện sắp tới ấy?" Accor nghĩ rất lâu.' },
      { bg: 'night', era: 5, pan: [-10, 0], light: 'rgba(5,8,30,.2)', fx: ['ember#ffc060', 'stars'], cast: [at('era5_boren', 70), at('era5_dean', 122), at('era5_rina', 174, { flip: true })], text: '"Có một buổi tối Boren làm cháy cả nồi khoai," cậu nói. "Riêng buổi đó thôi cũng đáng." Boren gật gù rất nghiêm trang.' },
      { bg: 'era5', era: 5, pan: [0, 14], light: 'rgba(80,0,60,.35)', fx: ['stars', 'ember#ff80c0'], sfx: 'roar', shake: 26, music: 'siege', cast: [at('era6_titan6', 120, { mode: DARK, in: 120 })], text: 'Ngoài kia, thứ khổng lồ làm bằng chỉ đang gục đầu vào gối, dỗ mình ngủ bằng tiếng tích tắc không bao giờ đổi.' },
      { card: 'NGÀY MAI', sub: 'Chương cuối, chưa ai viết', sfx: 'heavy', shake: 12 },
    ],
  },
  herd: {
    title: 'ĐÊM THỨ MỘT TRĂM LẺ MỘT', music: 'moon',
    shots: [
      { bg: 'field', pan: [12, 0], light: 'rgba(255,220,140,.16)', fx: ['ray', 'dust'], cast: friends(), text: 'Một trăm ngày yên ổn. Boren mở quán khoai. Dean ngủ nướng đủ một trăm lần, có ghi sổ đàng hoàng.' },
      { bg: 'forest', pan: [-10, 0], light: 'rgba(10,10,60,.5)', fx: ['stars', 'fog'], sfx: 'void', music: 'siege', cast: [at('beast_rina', 70), at('beast_lucas', 170)], text: 'Đêm thứ một trăm lẻ một, mọi con thú trên đời cùng ngẩng đầu. Không sủa, không gáy. Chỉ nghe.' },
      { bg: 'era5', era: 5, pan: [0, 14], fx: ['stars'], sfx: 'roar', shake: 24, cast: [at('beast_accor', 120, { mode: DARK })], text: 'Có ai đó đang gọi. Tiếng gọi cũ hơn mọi cái tên, và ngay cả rồng của Accor cũng quay đầu về phía bắc.' },
      { card: 'PHẦN 3', sub: 'Con thú cuối hàng', sfx: 'heavy', shake: 12 },
    ],
  },
  line: {
    title: 'HÀNG THÚ ĐẦU TIÊN', music: 'crypt',
    shots: [
      { bg: 'field', pan: [14, 0], light: 'rgba(255,200,120,.22)', fx: ['ray', 'dust'], cast: [at('beast_accor', 60), at('beast_boren', 180)], text: 'Ngày đất trời mới có, mọi con thú xếp thành một hàng. Người đi dọc hàng, và mỗi người gọi một cái tên.' },
      { bg: 'field', pan: [-12, 0], light: 'rgba(255,150,80,.24)', fx: ['dust'], cast: [at('beast_sisa', 60), at('beast_silke', 170)], text: 'Con nào được gọi thì mừng quýnh, chạy theo chủ mà quên ngoái lại. Hàng ngắn dần, ngắn dần.' },
      { bg: 'night', pan: [0, 12], light: 'rgba(5,8,30,.35)', fx: ['stars', 'fog'], sfx: 'void', shake: 14, cast: [at('era7_titan7', 120, { mode: DARK, in: 120 })], text: 'Con cuối cùng đã tự đeo yên sẵn. Nó đứng thẳng, vẫy đuôi, và người cuối cùng nhìn nó, rồi bỏ chạy.' },
    ],
    titan: 'titan7',
  },
  knock: {
    title: 'GÕ CỬA', music: 'moon', titan: 'titan7',
    shots: [
      { bg: 'night', era: 5, pan: [12, 0], light: 'rgba(5,8,30,.2)', fx: ['ember#ffc060', 'stars'], cast: [at('era5_accor', 60), at('era5_boren', 120), at('own_mai', 184, { flip: true })], text: 'Đống lửa trước cửa đá. Boren nướng dư một củ khoai, to nhất, rồi đặt sát khe cửa. Không ai hỏi vì sao.' },
      { bg: 'night', era: 5, pan: [-10, 0], light: 'rgba(5,8,30,.2)', fx: ['ember#ffc060', 'stars'], cast: [at('beast_accor', 70), at('beast_dean', 178, { flip: true })], text: 'Rồng nằm cạnh rồng tổ, đại bàng cạnh hổ. Lần đầu tiên sau ngàn vạn năm, chúng kể cho nhau nghe về con đứng cuối hàng.' },
      { bg: 'era5', era: 5, pan: [0, 14], light: 'rgba(40,0,70,.35)', fx: ['stars'], sfx: 'roar', shake: 26, music: 'siege', cast: [at('era7_titan7', 120, { mode: DARK, in: 120 })], text: 'Sáng ra, củ khoai đã biến mất. Trong khe cửa, một con mắt to như cái ao đang nhìn ra, chớp chớp.' },
      { card: 'HỖN ĐỘN', sub: 'Không ai chọn nó', sfx: 'heavy', shake: 12 },
    ],
  },
  circle: {
    title: 'VÒNG TRÒN KHÉP LẠI', music: 'moon',
    shots: [
      { bg: 'era5', era: 5, pan: [0, 14], fx: ['stars', 'shard'], sfx: 'boom', shake: 20, text: 'Mảnh lõi của con tàu rơi qua khe nứt. Nó rơi ngược qua trận chiến này, qua thành phố, qua đêm đăng quang.' },
      { bg: 'chapel', pan: [10, 0], fx: ['shardlie', 'glow'], sfx: 'cast', music: 'crypt', cast: [at('lich', 260, { to: 168, flip: true, mode: DARK })], text: 'Nó nằm lại dưới chân một vị vua trẻ. Varkas nhặt lên, thấy cả bầu trời đầy tàu, và quyết định sẽ che trời.' },
      { bg: 'swamp', pan: [-14, 0], fx: ['fog'], text: 'Vì có ấn nên có sương. Vì có sương nên có một cậu vua trẻ đi phá sương.' },
      { bg: 'field', pan: [14, 0], light: 'rgba(255,170,80,.2)', fx: ['ray'], sfx: 'rise', music: 'finale', cast: friends(), text: 'Và vì phá được sương, một ngày kia sẽ có một con tàu. Muốn vòng tròn đứt, phải có ai đó buông tay ở đúng chỗ này.' },
      { card: 'SÔNG LAM', sub: 'Lần đầu tiên. Lần cuối cùng.', sfx: 'heavy', shake: 12 },
    ],
  },
};
/** Phim chiếu sau khi thắng màn nào. */
export const FILM_AFTER = { chapter20: 'shatter', chapter22: 'thief', chapter26: 'knot', chapter29: 'eve', chapter30: 'herd', chapter35: 'line', chapter39: 'knock', chapter3: 'dawn', chapter5: 'crown', chapter8: 'lucas', chapter15: 'silke', chapter16: 'fleet', chapter19: 'circle' };
export const shotsOf = (id, story = {}) => FILMS[id].shots.filter(s => !s.when || (story[s.when[0]] || 'spare') === s.when[1]);
