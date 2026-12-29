// Ba cái kết. pick: nút chọn ở cây cầu. lines tối đa 36 chữ mỗi dòng sau khi ngắt. young: chỉ còn Accor trẻ; mask: Accor đeo mặt nạ.
export const ENDINGS = {
  break: {
    pick: 'PHÁ ẤN', title: 'MỘT SÁNG BÌNH THƯỜNG', scene: 'scene_field_0', young: true,
    lines: [
      'Accor đập Thuyết Ấn xuống mặt cầu. Vòng lặp đứt. Không có hạm đội nào từng tới.',
      'Từng người trong đội tan vào nắng. Boren cười to. Silke vẫy tay. Lucas đi sau cùng, vẫn ngoái lại.',
      'Bên bờ nam, một vị vua trẻ rút kiếm. Tay run, và không hiểu vì sao mình lại muốn khóc.',
    ],
  },
  keep: {
    pick: 'GIỮ ẤN', title: 'VUA KHÔNG MẶT', scene: 'scene_era5_0', mask: true,
    lines: [
      'Chỉ một lần nữa thôi. Lần này sẽ cứu được tất cả. Accor nhặt chiếc mặt nạ rỗng lên.',
      'Mặt nạ vừa khít, như đã được đẽo cho gương mặt này từ một ngàn năm trước.',
      'Trên trời, một ngôi sao bắt đầu di chuyển.',
    ],
    note: 'Đã mở VÒNG LẶP 2 ở màn hình đầu',
  },
  mist: {
    pick: 'TRẢ ẤN CHO VARKAS', title: 'MÀN SƯƠNG KHÔNG CẦN MÁU', scene: 'scene_forest_0',
    lines: [
      'Mạc Sầu biết công thức. Silke biết tính. Lucas biết khi nào phải dừng. Accor chỉ cần tin họ.',
      'Bốn người dựng lại màn sương, nuôi bằng hơi nước sông Lam thay vì mạng người, rồi trao ấn cho Varkas trẻ.',
      'Hạm đội bay ngang và không thấy gì ngoài mây. Không ai phải chết. Sáng hôm sau, cả đội cãi nhau xem ai nấu cơm.',
    ],
    note: 'Kết ẩn: tha Mạc Sầu, Lucas và Silke',
  },
};
/** Những kết chọn được với các lựa chọn đã làm. */
export const endingsOf = story => ['break', 'keep', ...(['chancellor', 'lucas', 'silke'].every(k => story[k] === 'spare') ? ['mist'] : [])];
