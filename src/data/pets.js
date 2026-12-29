// Pet: mỗi tướng dắt một con. Nở ra sau khi thắng màn `from`, lớn theo số trận đánh cùng chủ, tiến hóa hai lần.
// p: cộng cho chủ theo bậc (cùng tên khóa với nội công của phái, xem perk trong Unit.js).
// aid: xông ra đánh thêm một đòn sau khi hai bên đánh xong; odds là % theo bậc, power là sát lực gốc theo bậc.
// ward: đỡ thay chủ, đòn trúng đầu tiên còn một nửa. rebirth: từ bậc 3, một lần mỗi màn cứu chủ khỏi ngã. note tối đa 2 dòng 36 chữ.
export const PETS = {
  wolf: {
    from: 'chapter1', home: 'accor', name: 'SÓI TUYẾT', forms: ['CÚN XÁM', 'SÓI GIÓ', 'SÓI BĂNG'], col: '#9cc8ff', fx: ['claw', 'ice'], sfx: 'claw', pop: 'CẮN!',
    p: { crit: [4, 7, 11] }, aid: { odds: [35, 45, 60], power: [5, 9, 14] }, note: 'Chủ dễ bạo kích hơn. Sói lao vào cắn, đau nhất trong bảy con.',
    tale: 'Một con cún xám đi theo đoàn quân từ bờ sông Lam. Đuổi mấy cũng không về.',
  },
  mist: {
    from: 'chapter2', home: 'silke', name: 'MÂY SƯƠNG', forms: ['GIỌT SƯƠNG', 'MÂY NHỎ', 'VUA SƯƠNG'], col: '#c0b0ff', fx: ['vortex', 'dark'], sfx: 'void', pop: 'ÔM CHẶT!',
    p: { feast: [4, 7, 10] }, aid: { odds: [35, 45, 60], power: [2, 5, 9], chill: true }, note: 'Chủ hạ gục địch thì được hồi máu. Mây ôm lấy địch, làm chậm.',
    tale: 'Hang sâu tan sương, còn sót lại một giọt biết chớp mắt. Nó chui vào mũ Silke ngủ.',
  },
  dragon: {
    from: 'chapter3', home: 'lucas', name: 'RỒNG LỬA', forms: ['RỒNG CON', 'RỒNG ĐỎ', 'RỒNG CHÚA'], col: '#ff9a4a', fx: ['blast', 'fire'], sfx: 'boom', pop: 'PHUN LỬA!',
    p: { dmg: [1, 2, 3] }, aid: { odds: [30, 40, 55], power: [4, 7, 12], burn: true }, note: 'Chủ đánh đau hơn. Rồng phun lửa, đất dưới chân địch bốc cháy.',
    tale: 'Con rồng già giữa hồ lửa để lại một quả trứng. Trứng nở trong tay Lucas.',
  },
  fox: {
    from: 'chapter5', home: 'rina', name: 'HỒ LY', forms: ['CÁO MỘT ĐUÔI', 'CÁO BA ĐUÔI', 'CÁO CHÍN ĐUÔI'], col: '#ffb070', fx: ['cross', 'blood'], sfx: 'slice', pop: 'TRỘM MÁU!',
    p: { dodge: [5, 9, 14] }, aid: { odds: [35, 45, 60], power: [3, 6, 11], drain: true }, note: 'Chủ né giỏi hơn. Cáo cào địch rồi mang máu về hồi cho chủ.',
    tale: 'Đêm đăng quang có con cáo lẻn vào bếp hoàng cung ăn vụng. Rina bắt được, rồi nuôi luôn.',
  },
  turtle: {
    from: 'chapter7', home: 'boren', name: 'RÙA NÚI', forms: ['RÙA CON', 'RÙA PHA LÊ', 'RÙA THẦN'], col: '#9ce8d8', fx: ['guard', 'steel'], sfx: 'clang', pop: 'RÙA ĐỠ!',
    p: { wall: [1, 2, 3] }, ward: { odds: [35, 50, 65] }, note: 'Chủ bớt đau. Rùa nhảy ra đỡ, đòn trúng đầu tiên còn một nửa.',
    tale: 'Dưới lớp băng Đỉnh Rồng Ngủ có một con rùa ngủ quên. Boren gõ mai nó để hỏi đường.',
  },
  phoenix: {
    from: 'chapter8', home: 'sisa', name: 'PHƯỢNG HOÀNG', forms: ['GÀ CON', 'CHIM LỬA', 'PHƯỢNG HOÀNG'], col: '#ffd070', fx: ['rays', 'holy'], sfx: 'chime', pop: 'TÁI SINH!',
    p: { regen: [2, 4, 7] }, rebirth: true, note: 'Đầu lượt hồi máu cho chủ. Bậc 3: mỗi màn cứu chủ khỏi ngã một lần.',
    tale: 'Giữa đám buồm cháy có con gà con không sém một sợi lông. Sisa bế nó lên bờ.',
  },
  bot: {
    from: 'chapter13', home: 'dean', name: 'RÔ BÔ BI', forms: ['BI', 'BI HAI TAY', 'BI THIÊN SỨ'], col: '#7af0e8', fx: ['zap', 'thunder'], sfx: 'zap', pop: 'GIẬT ĐIỆN!',
    p: { hit: [6, 10, 15] }, aid: { odds: [35, 45, 60], power: [3, 6, 10], chain: 0.5 }, note: 'Chủ đánh trúng hơn. Bi phóng điện, giật lan sang địch đứng cạnh.',
    tale: 'Cái đèn đường biết chào hóa ra có chân. Nó xin đi theo Dean và tự giới thiệu là Bi.',
  },
};
export const PET_IDS = Object.keys(PETS);
/** Số điểm thân thiết để lên bậc 1, 2, 3. */
export const GROW = [0, 20, 60];
/** Mỗi màn đã qua tính chừng này điểm cho người vào thẳng giữa truyện. */
export const GROW_PER_CHAPTER = 7;
/** Cho ăn ở trại: giá theo bậc, điểm mỗi lần, số lần mỗi màn. */
export const FEED = { price: [400, 900, 0], gain: 4, times: 3 };
export const stageOf = pet => GROW.filter(n => pet.exp >= n).length;   // 1..3
