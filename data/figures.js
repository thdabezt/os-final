import { bi } from '../solvers.js';

export const FIGURES = {
  processStates: {
    height: 220,
    caption: bi('Năm trạng thái và nguyên nhân chuyển', 'The five states and what causes each move'),
    boxes: [
      [6, 60, 70, 40, bi('New\nmới', 'New')],
      [120, 60, 84, 40, bi('Ready\nsẵn sàng', 'Ready')],
      [272, 60, 80, 40, bi('Running\nđang chạy', 'Running'), 'hi'],
      [384, 60, 72, 40, bi('Terminated\nkết thúc', 'Terminated')],
      [194, 170, 88, 40, bi('Waiting\nchờ', 'Waiting'), 'warn'],
    ],
    arrows: [
      [[76, 80, 120, 80], bi('nhận', 'admit'), '', [98, 52]],
      [[204, 70, 272, 70], bi('cấp CPU', 'dispatch'), '', [238, 52]],
      [[272, 92, 204, 92], bi('ngắt, hết q', 'interrupt'), '', [238, 110]],
      [[352, 80, 384, 80], 'exit', '', [368, 52]],
      [[310, 100, 262, 170], bi('chờ I/O', 'I/O wait'), '', [298, 146, 'start']],
      [[212, 170, 162, 100], bi('I/O xong', 'I/O done'), '', [178, 146, 'end']],
    ],
  },
  multilevelQueue: {
    height: 200,
    caption: bi('Mỗi tiến trình nằm cố định trong một hàng đợi; hàng cao trống thì hàng thấp mới chạy', 'Each process stays in one queue; a lower queue runs only when the higher ones are empty'),
    boxes: [
      [6, 14, 130, 36, bi('Hệ thống', 'System'), 'hi'], [160, 18, 28, 28, 'P1'], [194, 18, 28, 28, 'P2'],
      [6, 74, 130, 36, bi('Tương tác · RR', 'Interactive · RR')], [160, 78, 28, 28, 'P3'], [194, 78, 28, 28, 'P4'], [228, 78, 28, 28, 'P5'],
      [6, 134, 130, 36, bi('Theo lô · FCFS', 'Batch · FCFS')], [160, 138, 28, 28, 'P6'],
      [380, 70, 66, 44, 'CPU', 'ok'],
    ],
    arrows: [
      [[222, 32, 380, 80], bi('1. phục vụ trước', '1. served first'), '', [318, 44]],
      [[256, 92, 380, 92], '2.', '', [310, 86]],
      [[188, 152, 380, 104], bi('3. dễ bị đói', '3. may starve'), '', [318, 142]],
    ],
  },
  safeStates: {
    height: 170,
    caption: bi('Bế tắc luôn nằm trong vùng không an toàn, nhưng không an toàn chưa chắc đã bế tắc', 'Deadlock is always inside the unsafe region, but unsafe does not have to mean deadlock'),
    boxes: [
      [10, 14, 190, 146, bi('An toàn (safe)\ncòn chuỗi an toàn', 'Safe\na safe sequence exists'), 'ok'],
      [200, 14, 250, 146, '', 'warn'],
      [290, 74, 130, 66, bi('Bế tắc\n(deadlock)', 'Deadlock'), 'err'],
    ],
    labels: [[325, 42, bi('Không an toàn (unsafe)', 'Unsafe')]],
  },
  claimEdges: {
    height: 200,
    caption: bi('Cấp R2 cho P2 sẽ khép vòng P1 → R2 → P2 → R1 → P1, nên P2 phải chờ dù R2 đang rỗi', 'Granting R2 to P2 would close the cycle P1 → R2 → P2 → R1 → P1, so P2 waits although R2 is free'),
    boxes: [
      [40, 78, 44, 44, 'P1', 'plain', true], [376, 78, 44, 44, 'P2', 'plain', true],
      [208, 14, 44, 38, 'R1', 'hi'], [208, 148, 44, 38, 'R2'],
    ],
    arrows: [
      [[208, 38, 82, 88], bi('P1 đang giữ', 'P1 holds'), '', [128, 50]],
      [[378, 88, 252, 38], bi('P2 đang xin', 'P2 requests'), '', [332, 50]],
      [[82, 112, 208, 162], bi('báo trước', 'claim'), 'dash', [128, 152]],
      [[378, 112, 252, 162], bi('báo trước', 'claim'), 'dash', [332, 152]],
    ],
  },
  buildPipeline: {
    height: 160,
    caption: bi('Đường đi của một chương trình, từ mã nguồn tới bộ nhớ', 'The path of a program from source code to memory'),
    boxes: [
      [6, 12, 90, 40, bi('Mã nguồn', 'Source code')], [126, 12, 90, 40, bi('Biên dịch\n(compiler)', 'Compiler'), 'hi'], [246, 12, 90, 40, 'Object\nmodule'], [366, 12, 88, 40, bi('Liên kết\n(linker)', 'Linker'), 'hi'],
      [366, 92, 88, 40, 'Load\nmodule'], [246, 92, 90, 40, bi('Nạp\n(loader)', 'Loader'), 'hi'], [116, 92, 100, 40, bi('Ảnh nhị phân\ntrong bộ nhớ', 'Binary image\nin memory'), 'ok'],
    ],
    arrows: [[[96, 32, 126, 32]], [[216, 32, 246, 32]], [[336, 32, 366, 32]], [[410, 52, 410, 92]], [[366, 112, 336, 112]], [[246, 112, 216, 112]]],
    labels: [[171, 68, 'compile time'], [291, 150, 'load time'], [166, 150, 'execution time']],
  },
  limitRelocation: {
    height: 170,
    caption: bi('So với limit trước, rồi mới cộng relocation (base)', 'Compare with limit first, then add relocation (base)'),
    boxes: [
      [6, 40, 54, 40, 'CPU'], [134, 40, 80, 40, '< limit ?', 'hi'], [270, 40, 64, 40, '+ base', 'hi'], [396, 40, 60, 40, bi('Bộ nhớ', 'Memory'), 'ok'],
      [104, 126, 140, 34, bi('Lỗi địa chỉ (trap)', 'Addressing error (trap)'), 'err'],
    ],
    arrows: [
      [[60, 60, 134, 60], bi('logic', 'logical')], [[214, 60, 270, 60], bi('có', 'yes')], [[334, 60, 396, 60], bi('vật lý', 'physical')],
      [[174, 80, 174, 126], bi('không', 'no'), '', [182, 108, 'start']],
    ],
  },
  tlbLookup: {
    height: 210,
    caption: bi('Trúng TLB: 1 lần truy cập bộ nhớ. Trượt: thêm 1 lần để đọc bảng trang', 'TLB hit: 1 memory access. Miss: 1 more to read the page table'),
    boxes: [
      [6, 16, 90, 36, 'CPU: (p, d)'], [156, 16, 80, 36, 'TLB', 'hi'], [336, 16, 80, 36, 'frame f', 'ok'],
      [146, 98, 100, 40, bi('Bảng trang\n(trong RAM)', 'Page table\n(in RAM)'), 'warn'], [310, 162, 140, 36, bi('Bộ nhớ: ô (f, d)', 'Memory: cell (f, d)'), 'ok'],
    ],
    arrows: [
      [[96, 34, 156, 34], 'p'], [[236, 34, 336, 34], bi('trúng (hit)', 'hit')],
      [[196, 52, 196, 98], bi('trượt (miss)', 'miss'), '', [204, 80, 'start']], [[246, 118, 350, 118, 350, 52], bi('đọc thêm 1 lần', '1 extra read'), '', [298, 112]],
      [[392, 52, 392, 162], 'f', '', [400, 110, 'start']], [[51, 52, 51, 180, 310, 180], bi('d giữ nguyên', 'd is unchanged'), 'dash', [180, 174]],
    ],
  },
  segmentation: {
    height: 204,
    caption: bi('Mỗi đoạn có base và limit riêng trong bảng phân đoạn', 'Each segment has its own base and limit in the segment table'),
    boxes: [
      [6, 22, 80, 36, 'CPU: (s, d)'], [130, 12, 130, 56, bi('Bảng phân đoạn\ndòng s: limit, base', 'Segment table\nrow s: limit, base'), 'hi'], [300, 22, 90, 36, 'd < limit ?', 'hi'],
      [300, 102, 90, 36, 'base + d', 'ok'], [130, 102, 130, 36, bi('Bộ nhớ vật lý', 'Physical memory'), 'ok'], [290, 164, 110, 30, bi('Lỗi (trap)', 'Error (trap)'), 'err'],
    ],
    arrows: [
      [[86, 40, 130, 40], 's'], [[260, 40, 300, 40]], [[345, 58, 345, 102], bi('có', 'yes'), '', [338, 84, 'end']], [[300, 120, 260, 120]],
      [[390, 40, 440, 40, 440, 179, 400, 179], bi('không', 'no'), '', [434, 100, 'end']],
    ],
  },
  partitions: {
    height: 184,
    caption: bi('Cùng ba tiến trình, hai cách cấp phát liên tục', 'The same three processes under two kinds of contiguous allocation'),
    boxes: [
      [10, 34, 56, 40, 'OS'],
      [66, 34, 96, 40, '', 'ghost'], [66, 34, 62, 40, 'P1', 'hi'], [162, 34, 96, 40, '', 'ghost'], [162, 34, 84, 40, 'P2', 'hi'], [258, 34, 96, 40, bi('trống', 'free'), 'ghost'], [354, 34, 96, 40, '', 'ghost'], [354, 34, 48, 40, 'P3', 'hi'],
      [10, 126, 56, 40, 'OS'], [66, 126, 62, 40, 'P1', 'hi'], [128, 126, 50, 40, 'hole', 'ghost'], [178, 126, 84, 40, 'P2', 'hi'], [262, 126, 60, 40, 'hole', 'ghost'], [322, 126, 48, 40, 'P3', 'hi'], [370, 126, 80, 40, 'hole', 'ghost'],
    ],
    labels: [
      [10, 24, bi('MFT: khối chia sẵn, chỗ thừa trong khối là phân mảnh trong', 'MFT: fixed blocks, unused space inside is internal fragmentation'), 'start'],
      [10, 116, bi('MVT: cấp đúng cỡ, hole rải rác là phân mảnh ngoài', 'MVT: exact size, scattered holes are external fragmentation'), 'start'],
    ],
  },
  pageReplacement: {
    height: 210,
    caption: bi('Khi không còn frame rỗi: cứu dữ liệu đã sửa trước, rồi mới nạp trang mới', 'With no free frame: save modified data first, then load the new page'),
    boxes: [
      [10, 14, 120, 110, '', 'plain'], [20, 48, 100, 44, bi('frame của\ntrang nạn nhân', 'frame of the\nvictim page'), 'warn'], [350, 30, 100, 78, bi('Đĩa', 'Disk')],
      [130, 142, 210, 58, bi('Bảng trang\n2. nạn nhân thành invalid\n4. trang mới thành valid', 'Page table\n2. victim becomes invalid\n4. new page becomes valid'), 'hi'],
    ],
    arrows: [[[120, 58, 350, 58], bi('1. ghi ra nếu modify bit = 1', '1. write out if modify bit = 1')], [[350, 86, 120, 86], bi('3. đọc trang mới vào', '3. read the new page in')]],
    labels: [[70, 34, bi('Bộ nhớ', 'Memory')]],
  },
  thrashingCurve: {
    height: 210,
    caption: bi('Thêm tiến trình thì CPU bận hơn, tới một đỉnh rồi giảm đột ngột khi thrashing bắt đầu', 'More processes keep the CPU busier up to a peak, then it drops suddenly when thrashing begins'),
    paths: [['M40 178 C120 120 180 50 262 44 C300 42 318 62 330 110 C338 145 348 160 430 168', 'hi']],
    arrows: [[[40, 180, 40, 18]], [[40, 180, 446, 180]], [[302, 176, 302, 28], '', 'dash line']],
    labels: [[50, 22, bi('Mức sử dụng CPU', 'CPU utilization'), 'start'], [446, 200, bi('Mức đa chương trình', 'Degree of multiprogramming'), 'end'], [346, 100, 'thrashing', 'start']],
  },
  directoryKinds: {
    height: 196,
    caption: bi('Một mức: trùng tên là hỏng. Hai mức: mỗi người dùng một thư mục. Cây: thư mục lồng nhau', 'One level: names clash. Two levels: one directory per user. Tree: nested directories'),
    boxes: [
      [42, 32, 56, 24, 'root', 'hi'], [8, 88, 34, 22, 'a'], [52, 88, 34, 22, 'b'], [96, 88, 34, 22, 'c'],
      [202, 32, 56, 24, 'root', 'hi'], [164, 88, 56, 22, 'user1', 'hi'], [240, 88, 56, 22, 'user2', 'hi'], [160, 140, 28, 22, 'a'], [196, 140, 28, 22, 'b'], [236, 140, 28, 22, 'a'], [272, 140, 28, 22, 'c'],
      [364, 32, 56, 24, 'root', 'hi'], [326, 88, 46, 22, 'bin', 'hi'], [402, 88, 50, 22, 'home', 'hi'], [374, 134, 40, 22, 'ana', 'hi'], [424, 134, 32, 22, 'x'], [380, 172, 28, 20, 'a'],
    ],
    arrows: [
      [[70, 56, 25, 88], '', 'line'], [[70, 56, 69, 88], '', 'line'], [[70, 56, 113, 88], '', 'line'],
      [[230, 56, 192, 88], '', 'line'], [[230, 56, 268, 88], '', 'line'], [[192, 110, 174, 140], '', 'line'], [[192, 110, 210, 140], '', 'line'], [[268, 110, 250, 140], '', 'line'], [[268, 110, 286, 140], '', 'line'],
      [[392, 56, 349, 88], '', 'line'], [[392, 56, 427, 88], '', 'line'], [[427, 110, 394, 134], '', 'line'], [[427, 110, 440, 134], '', 'line'], [[394, 156, 394, 172], '', 'line'],
    ],
    labels: [[70, 18, bi('Một mức', 'One level')], [230, 18, bi('Hai mức', 'Two levels')], [392, 18, bi('Cây', 'Tree')]],
  },
  sharedFile: {
    height: 150,
    caption: bi('Đồ thị phi chu trình: một tệp có hai tên và hai đường dẫn', 'Acyclic graph: one file has two names and two paths'),
    boxes: [[200, 10, 60, 26, 'root', 'hi'], [90, 60, 70, 26, 'dict', 'hi'], [300, 60, 70, 26, 'spell', 'hi'], [195, 112, 70, 28, 'list', 'ok']],
    arrows: [[[200, 28, 140, 60]], [[260, 28, 320, 60]], [[140, 86, 200, 112], '/dict/list', '', [156, 106, 'end']], [[320, 86, 260, 112], '/spell/list', '', [304, 106, 'start']]],
  },
  fileSystemLayers: {
    height: 246,
    caption: bi('Mỗi tầng dùng dịch vụ của tầng ngay dưới', 'Each layer uses the services of the layer right below'),
    boxes: [
      [6, 6, 180, 28, bi('Chương trình ứng dụng', 'Application programs')], [6, 46, 180, 28, 'Logical file system', 'hi'], [6, 86, 180, 28, 'File-organization module', 'hi'],
      [6, 126, 180, 28, 'Basic file system', 'hi'], [6, 166, 180, 28, 'I/O control', 'hi'], [6, 206, 180, 28, bi('Thiết bị', 'Devices'), 'ok'],
    ],
    arrows: [[[96, 34, 96, 46]], [[96, 74, 96, 86]], [[96, 114, 96, 126]], [[96, 154, 96, 166]], [[96, 194, 96, 206]]],
    labels: [
      [200, 64, bi('thư mục, FCB, bảo vệ', 'directories, FCB, protection'), 'start'], [200, 104, bi('khối logic thành khối vật lý, vùng trống', 'logical to physical blocks, free space'), 'start'],
      [200, 144, bi('lệnh chung: đọc, ghi khối vật lý', 'generic commands: read, write a block'), 'start'], [200, 184, bi('trình điều khiển, xử lý ngắt', 'device drivers, interrupt handlers'), 'start'],
    ],
  },
  openTables: {
    height: 126,
    caption: bi('read(3): từ chỉ số của tiến trình tới khối dữ liệu', 'read(3): from the index in the process to the data blocks'),
    boxes: [
      [4, 46, 124, 60, bi('Bảng mở tệp\ncủa tiến trình', 'Per-process\nopen-file table'), 'hi'], [158, 46, 124, 60, bi('Bảng mở tệp\ntoàn hệ thống', 'System-wide\nopen-file table'), 'hi'],
      [312, 46, 58, 60, 'FCB\n(inode)'], [398, 46, 58, 60, bi('Khối\ndữ liệu', 'Data\nblocks'), 'ok'],
    ],
    arrows: [[[66, 16, 66, 46], 'read(3)', '', [74, 28, 'start']], [[128, 76, 158, 76]], [[282, 76, 312, 76]], [[370, 76, 398, 76]]],
  },
  combinedInode: {
    height: 206,
    caption: bi('Sơ đồ kết hợp của UNIX: tệp nhỏ đi thẳng, tệp lớn đi qua 1, 2 hoặc 3 cấp khối chỉ số', 'The UNIX combined scheme: small files go straight, large ones through 1, 2 or 3 levels of index blocks'),
    boxes: [
      [6, 10, 116, 32, bi('quyền, chủ, cỡ', 'mode, owner, size')], [6, 48, 116, 32, bi('trực tiếp', 'direct'), 'ok'], [6, 86, 116, 32, bi('gián tiếp đơn', 'single indirect'), 'hi'], [6, 124, 116, 32, bi('gián tiếp đôi', 'double indirect'), 'hi'], [6, 162, 116, 32, bi('gián tiếp ba', 'triple indirect'), 'hi'],
      [398, 50, 56, 28, bi('dữ liệu', 'data'), 'ok'], [160, 88, 50, 28, 'index', 'hi'], [398, 88, 56, 28, bi('dữ liệu', 'data'), 'ok'],
      [160, 126, 50, 28, 'index', 'hi'], [238, 126, 50, 28, 'index', 'hi'], [398, 126, 56, 28, bi('dữ liệu', 'data'), 'ok'],
      [160, 164, 50, 28, 'index', 'hi'], [238, 164, 50, 28, 'index', 'hi'], [316, 164, 50, 28, 'index', 'hi'], [398, 164, 56, 28, bi('dữ liệu', 'data'), 'ok'],
    ],
    arrows: [
      [[122, 64, 398, 64]], [[122, 102, 160, 102]], [[210, 102, 398, 102]], [[122, 140, 160, 140]], [[210, 140, 238, 140]], [[288, 140, 398, 140]],
      [[122, 178, 160, 178]], [[210, 178, 238, 178]], [[288, 178, 316, 178]], [[366, 178, 398, 178]],
    ],
  },
  scanLook: {
    height: 220,
    caption: bi('Yêu cầu 10, 35, 70, 90, 130, 160; đầu đọc ở 50, đang đi về 0', 'Requests 10, 35, 70, 90, 130, 160; the head is at 50, moving towards 0'),
    boxes: [[46, 32, 8, 8, '', 'hi', true], [96, 32, 8, 8, '', 'hi', true], [167, 32, 8, 8, '', 'hi', true], [207, 32, 8, 8, '', 'hi', true], [287, 32, 8, 8, '', 'hi', true], [348, 32, 8, 8, '', 'hi', true], [125, 31, 10, 10, '', 'err', true]],
    arrows: [
      [[30, 36, 430, 36], '', 'line'],
      [[130, 76, 30, 76, 30, 88, 352, 88], bi('SCAN: đi tới tận biên 0 rồi quay lại', 'SCAN: goes to the edge 0, then turns back'), 'hi', [260, 78]],
      [[130, 128, 50, 128, 50, 140, 352, 140], bi('LOOK: quay lại ngay ở yêu cầu cuối (10)', 'LOOK: turns back at the last request (10)'), 'hi', [262, 130]],
      [[130, 176, 50, 176], '', 'hi'], [[50, 186, 352, 186], bi('C-LOOK: nhảy sang yêu cầu xa nhất (160), không phục vụ', 'C-LOOK: jumps to the farthest request (160), serving none'), 'dash', [298, 178]], [[352, 198, 171, 198], '', 'hi'],
    ],
    labels: [[30, 24, '0'], [430, 24, '199'], [130, 24, bi('đầu đọc', 'head')]],
  },
  diskFormat: {
    height: 90,
    caption: bi('Low-level format thường làm ở nhà máy; hai bước sau do hệ điều hành làm', 'Low-level formatting is usually done at the factory; the OS does the last two steps'),
    boxes: [
      [2, 20, 66, 46, bi('Đĩa trắng', 'Blank disk')], [88, 20, 110, 46, bi('Low-level format\nchia sector', 'Low-level format\nmakes sectors'), 'warn'],
      [218, 20, 104, 46, bi('Chia partition\nnhóm cylinder', 'Partitioning\ncylinder groups'), 'hi'], [342, 20, 114, 46, bi('Logical format\ntạo hệ thống tệp', 'Logical format\nmakes file system'), 'hi'],
    ],
    arrows: [[[68, 43, 88, 43]], [[198, 43, 218, 43]], [[322, 43, 342, 43]]],
  },
  criticalSection: {
    height: 196,
    caption: bi('Cấu trúc chung của tiến trình có miền găng', 'The general structure of a process with a critical section'),
    boxes: [
      [100, 8, 250, 32, bi('Entry section: xin vào', 'Entry section: ask to enter'), 'warn'], [100, 54, 250, 32, bi('Critical section: dùng dữ liệu chung', 'Critical section: use shared data'), 'err'],
      [100, 100, 250, 32, bi('Exit section: báo đã ra', 'Exit section: announce leaving'), 'ok'], [100, 146, 250, 32, bi('Remainder section: phần còn lại', 'Remainder section: other code')],
    ],
    arrows: [[[225, 40, 225, 54]], [[225, 86, 225, 100]], [[225, 132, 225, 146]], [[100, 162, 62, 162, 62, 24, 100, 24], bi('lặp lại', 'repeat'), '', [56, 96, 'end']]],
    labels: [[358, 74, bi('mỗi lúc 1 tiến trình', '1 process at a time'), 'start']],
  },
  streams: {
    height: 232,
    caption: bi('STREAMS: kênh hai chiều giữa tiến trình và thiết bị', 'STREAMS: a two-way channel between a process and a device'),
    boxes: [
      [140, 6, 180, 28, bi('Tiến trình người dùng', 'User process')], [140, 54, 180, 28, 'Stream head', 'hi'], [140, 102, 180, 28, bi('Module (0 hoặc nhiều)', 'Modules (0 or more)')], [140, 150, 180, 28, 'Driver end', 'hi'], [140, 198, 180, 28, bi('Thiết bị', 'Device'), 'ok'],
    ],
    arrows: [
      [[200, 34, 200, 54]], [[260, 54, 260, 34]], [[200, 82, 200, 102]], [[260, 102, 260, 82]], [[200, 130, 200, 150]], [[260, 150, 260, 130]], [[200, 178, 200, 198]], [[260, 198, 260, 178]],
    ],
    labels: [[130, 72, bi('nối với tiến trình', 'faces the process'), 'end'], [130, 168, bi('nối với thiết bị', 'faces the device'), 'end'], [330, 120, bi('ghi: xuống, đọc: lên', 'write: down, read: up'), 'start']],
  },
  rpc: {
    height: 160,
    caption: bi('Stub giấu việc gửi nhận qua mạng, nên gọi từ xa trông như gọi hàm thường', 'Stubs hide the network, so a remote call looks like a normal call'),
    boxes: [
      [6, 10, 100, 36, 'Client'], [6, 96, 100, 46, bi('Client stub\nđóng gói', 'Client stub\npacks'), 'hi'], [354, 10, 100, 36, 'Server'], [354, 96, 100, 46, bi('Server stub\nmở gói, gọi hàm', 'Server stub\nunpacks, calls'), 'hi'],
    ],
    arrows: [
      [[44, 46, 44, 96], '1', '', [36, 76, 'end']], [[106, 108, 354, 108], bi('2. thông điệp qua mạng', '2. message over the network')], [[416, 96, 416, 46], '3', '', [424, 76, 'start']],
      [[392, 46, 392, 96], '4', '', [384, 76, 'end']], [[354, 132, 106, 132], bi('5. kết quả', '5. result')], [[68, 96, 68, 46], '6', '', [76, 76, 'start']],
    ],
  },
  mailbox: {
    height: 140,
    caption: bi('Trực tiếp: nêu tên nhau. Gián tiếp: cùng dùng một hộp thư', 'Direct: name each other. Indirect: share a mailbox'),
    boxes: [
      [6, 52, 40, 40, 'P', 'plain', true], [150, 52, 40, 40, 'Q', 'plain', true],
      [232, 52, 40, 40, 'P', 'plain', true], [306, 52, 72, 40, bi('Hộp thư A', 'Mailbox A'), 'hi'], [414, 24, 40, 40, 'Q', 'plain', true], [414, 84, 40, 40, 'R', 'plain', true],
    ],
    arrows: [[[46, 72, 150, 72], 'send(Q, m)'], [[272, 72, 306, 72]], [[378, 64, 414, 48]], [[378, 82, 414, 100]]],
    labels: [[98, 20, bi('Trực tiếp', 'Direct')], [320, 20, bi('Gián tiếp', 'Indirect')]],
  },
};
