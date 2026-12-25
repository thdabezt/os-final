import { bi } from '../../solvers.js';

export default [
  {
    title: bi('Cấu trúc đĩa và cách đánh địa chỉ', 'Disk structure and addressing'),
    points: [
      bi('**Track (rãnh)** là một vòng tròn trên mặt đĩa. **Sector** là một cung nhỏ của track. **Cylinder (trụ)** là tập các track cùng bán kính trên mọi mặt đĩa.', 'A **track** is one circle on a disk surface. A **sector** is a small arc of a track. A **cylinder** is the set of tracks with the same radius on all surfaces.'),
      bi('**Đầu đọc (head)** di chuyển giữa các cylinder, còn đĩa quay để đưa sector tới dưới đầu đọc.', 'The **head** moves between cylinders, while the disk rotates to bring a sector under the head.'),
      bi('Ổ đĩa được đánh địa chỉ như một **mảng lớn một chiều** gồm các **khối logic (logical block)**. Khối logic là đơn vị truyền nhận nhỏ nhất.', 'A disk is addressed as a **large one-dimensional array** of **logical blocks**. The logical block is the smallest unit of transfer.'),
      bi('Mảng khối logic được ánh xạ **tuần tự** vào các sector. **Sector 0** là sector đầu tiên, trên track đầu tiên của cylinder **ngoài cùng**; có chỗ gọi gọn là "track nằm ngoài cùng", ý như nhau.', 'The array of logical blocks is mapped **sequentially** onto the sectors. **Sector 0** is the first sector of the first track on the **outermost** cylinder; some texts just say "the outermost track", meaning the same.'),
      bi('**Thứ tự ánh xạ**: hết các sector của một track, sang track khác trong cùng cylinder, rồi mới sang cylinder kế tiếp, **từ ngoài vào trong**. Không phải từ trong ra, từ giữa ra hay ngẫu nhiên.', '**Mapping order**: all sectors of a track, then the other tracks of the same cylinder, then the next cylinder, **from the outermost to the innermost**. Not from the inside out, from the middle, or at random.'),
      bi('Lý do đi hết cylinder rồi mới sang cylinder khác: đọc các khối liên tiếp thì đầu đọc ít phải di chuyển nhất.', 'Why a cylinder is finished before moving on: reading consecutive blocks then needs the least head movement.'),
    ],
    demo: ['hdd-ssd', 2, bi('Đĩa, rãnh, sector', 'Platters, tracks, sectors')],
    covers: ['st-x9', 'unv-41', 'unv-42', 'unv-44'],
  },
  {
    title: bi('Thời gian truy cập đĩa', 'Disk access time'),
    points: [
      bi('Hệ điều hành cần dùng phần cứng hiệu quả; với đĩa, điều đó nghĩa là **thời gian truy cập nhanh** và **băng thông lớn**.', 'The operating system must use hardware efficiently; for disks this means **fast access time** and **high bandwidth**.'),
      bi('**Seek time (thời gian dịch đầu đọc)**: thời gian chuyển đầu đọc đến **cylinder** chứa sector cần truy cập.', '**Seek time**: the time to move the head to the **cylinder** that contains the wanted sector.'),
      bi('**Độ trễ quay (rotational latency)**: thời gian chờ đĩa quay để **sector** cần truy cập tới đầu đọc.', '**Rotational latency**: the time spent waiting for the disk to rotate the wanted **sector** to the head.'),
      bi('**Dễ nhầm**: seek là đầu đọc di chuyển, rotational latency là đĩa quay. Thời gian truyền dữ liệu và thời gian yêu cầu nằm trong hàng đợi đĩa là hai khoảng khác nữa, không thuộc hai khái niệm này.', '**Easily confused**: in a seek the head moves, in rotational latency the disk turns. The data transfer time and the time a request waits in the disk queue are separate things, part of neither.'),
    ],
    demo: ['hdd-ssd', 3, bi('Seek rồi chờ đĩa quay', 'Seek, then rotate')],
    covers: ['st-x1'],
  },
  {
    title: bi('Mục tiêu lập lịch đĩa và băng thông', 'Goal of disk scheduling and bandwidth'),
    points: [
      bi('**Lập lịch đĩa (disk scheduling)** chọn thứ tự phục vụ các yêu cầu đang chờ trong hàng đợi đĩa.', '**Disk scheduling** chooses the order in which requests waiting in the disk queue are served.'),
      bi('**Mục tiêu là giảm seek time**. Seek time tăng theo quãng đường, nên tương đương với giảm **khoảng cách dịch đầu đọc** giữa các cylinder. Vì vậy các thuật toán được so sánh bằng tổng số cylinder mà đầu đọc đi qua.', '**The goal is to reduce seek time**. Seek time grows with distance, so this amounts to reducing the **head movement** between cylinders. That is why algorithms are compared by the total number of cylinders the head passes over.'),
      bi('**Băng thông đĩa (disk bandwidth)** = tổng số byte đã truyền chia cho tổng thời gian từ **yêu cầu đầu tiên** đến khi **hoàn thành lần truyền cuối cùng**.', '**Disk bandwidth** = total number of bytes transferred divided by the total time from the **first request** to the **completion of the last transfer**.'),
      bi('Băng thông không tính theo số cylinder đã đi, dung lượng đĩa hay số yêu cầu: tử số luôn là số byte. Seek ngắn hơn thì tổng thời gian ngắn hơn, nên băng thông tăng.', 'Bandwidth is not based on cylinders travelled, disk capacity or the number of requests: the numerator is always bytes. Shorter seeks mean less total time, so bandwidth rises.'),
    ],
    covers: ['st-x2', 'st-04', 'st-x1', 'unv-43'],
  },
  {
    title: bi('FCFS và SSTF', 'FCFS and SSTF'),
    points: [
      bi('**FCFS (First come, first served)**: phục vụ đúng thứ tự đến. Công bằng, không gây starvation, nhưng đầu đọc có thể chạy qua chạy lại nên tổng quãng đường thường rất lớn.', '**FCFS (first come, first served)**: serves requests in arrival order. Fair and free of starvation, but the head may swing back and forth, so the total distance is usually very large.'),
      bi('**SSTF (Shortest seek time first)**: chọn yêu cầu có seek time nhỏ nhất tính từ **vị trí hiện tại** của đầu đọc, tức yêu cầu gần nhất, ở phía nào cũng được.', '**SSTF (shortest seek time first)**: picks the request with the smallest seek time from the **current head position**, that is, the nearest one on either side.'),
      bi('**SSTF là một dạng của SJF** trong lập lịch CPU: SJF chọn burst ngắn nhất, SSTF chọn seek ngắn nhất.', '**SSTF is a form of SJF** from CPU scheduling: SJF picks the shortest burst, SSTF picks the shortest seek.'),
      bi('**SSTF có thể gây bỏ đói (starvation)**: nếu yêu cầu gần đầu đọc liên tục xuất hiện, yêu cầu ở xa có thể không bao giờ được phục vụ. FCFS, SCAN và C-SCAN không bị trường hợp này.', '**SSTF can cause starvation**: if requests near the head keep arriving, a distant request may never be served. FCFS, SCAN and C-SCAN do not have this problem.'),
      bi('SSTF giảm quãng đường rất nhiều so với FCFS nhưng **không bảo đảm tối ưu**, vì nó chỉ chọn bước gần nhất trước mắt.', 'SSTF cuts the distance greatly compared with FCFS but is **not guaranteed to be optimal**, because it only looks at the nearest next step.'),
    ],
    demo: ['disk-scheduling', 3, 'SSTF'],
    covers: ['st-q18-1', 'st-x3', 'st-06', 'st-x11'],
  },
  {
    title: bi('SCAN và C-SCAN', 'SCAN and C-SCAN'),
    points: [
      bi('**SCAN**: đầu đọc đi từ một đầu đĩa sang đầu kia, phục vụ các yêu cầu trên đường; tới biên thì đổi chiều và **tiếp tục phục vụ trên đường về**, cứ thế lặp lại.', '**SCAN**: the head travels from one end of the disk to the other, serving requests on the way; at the edge it reverses and **keeps serving on the way back**, over and over.'),
      bi('SCAN còn gọi là **thuật toán thang máy (elevator algorithm)** vì giống thang máy đi hết một chiều rồi mới quay lại.', 'SCAN is also called the **elevator algorithm** because, like an elevator, it goes all the way in one direction before turning back.'),
      bi('**C-SCAN (Circular SCAN)**: chỉ phục vụ theo **một chiều**. Tới cuối đĩa, đầu đọc quay về đầu kia **mà không phục vụ yêu cầu nào**, rồi lại quét theo chiều cũ.', '**C-SCAN (circular SCAN)**: serves in **one direction only**. At the end of the disk the head returns to the other end **without serving any request**, then sweeps again in the same direction.'),
      bi('C-SCAN xem các cylinder như một **danh sách vòng**: cylinder cuối nối tiếp với cylinder đầu.', 'C-SCAN treats the cylinders as a **circular list**: the last cylinder is followed by the first.'),
      bi('**Vì sao cần C-SCAN**: khi SCAN đổi chiều, vùng gần đầu đọc vừa được phục vụ xong nên ít yêu cầu, còn vùng ở đầu kia đã chờ lâu nhất. C-SCAN quay thẳng về đó nên **thời gian chờ đồng đều hơn**.', '**Why C-SCAN exists**: when SCAN reverses, the area near the head has just been served and has few requests, while the far end has waited longest. C-SCAN goes straight back there, so **waiting times are more uniform**.'),
      bi('**Phải biết chiều di chuyển** của đầu đọc mới áp dụng được SCAN, C-SCAN và các biến thể; FCFS và SSTF thì không cần.', '**The direction of head movement must be known** to apply SCAN, C-SCAN and their variants; FCFS and SSTF do not need it.'),
    ],
    demo: ['disk-scheduling', 4, bi('SCAN như thang máy', 'SCAN, the elevator')],
    covers: ['st-q18-4', 'st-05', 'st-x4', 'st-q18-1', 'st-x10'],
  },
  {
    title: bi('LOOK và C-LOOK', 'LOOK and C-LOOK'),
    points: [
      bi('**LOOK** giống SCAN và **C-LOOK** giống C-SCAN, nhưng đầu đọc chỉ đi tới **yêu cầu xa nhất** theo chiều đang đi rồi quay lại, không đi hết tới biên đĩa.', '**LOOK** is like SCAN and **C-LOOK** is like C-SCAN, but the head goes only as far as the **furthest request** in its direction and then turns back, without going to the edge of the disk.'),
      bi('**C-SCAN** di chuyển giữa cylinder 0 và cylinder cuối. **C-LOOK** di chuyển giữa `cmin` (yêu cầu có số cylinder nhỏ nhất) và `cmax` (yêu cầu có số cylinder lớn nhất).', '**C-SCAN** moves between cylinder 0 and the last cylinder. **C-LOOK** moves between `cmin` (the request with the smallest cylinder number) and `cmax` (the request with the largest).'),
      bi('Vì bỏ đoạn đi tới biên không có yêu cầu, C-LOOK **giảm quãng đường** so với C-SCAN; nó không bao giờ dài hơn C-SCAN.', 'By skipping the stretch to an edge with no requests, C-LOOK **reduces the distance** compared with C-SCAN; it is never longer than C-SCAN.'),
      bi('C-LOOK **vẫn chỉ phục vụ một chiều**: từ `cmax` nhảy về `cmin` không phục vụ gì trên đường. Phục vụ cả hai chiều là LOOK và SCAN.', 'C-LOOK **still serves in one direction only**: it jumps from `cmax` back to `cmin` without serving anything on the way. LOOK and SCAN are the ones that serve in both directions.'),
    ],
    table: {
      headers: [bi('Thuật toán', 'Algorithm'), bi('Chọn yêu cầu kế tiếp', 'Next request'), bi('Chiều phục vụ', 'Serves in'), bi('Đi tới biên đĩa?', 'Goes to the disk edge?'), bi('Bỏ đói?', 'Starvation?')],
      rows: [
        ['FCFS', bi('Theo thứ tự đến', 'By arrival order'), bi('Tùy yêu cầu', 'Depends on requests'), bi('Không', 'No'), bi('Không', 'No')],
        ['SSTF', bi('Gần đầu đọc nhất', 'Nearest to the head'), bi('Tùy yêu cầu', 'Depends on requests'), bi('Không', 'No'), bi('Có', 'Yes')],
        ['SCAN', bi('Kế tiếp trên đường quét', 'Next along the sweep'), bi('Hai chiều', 'Both directions'), bi('Có', 'Yes'), bi('Không', 'No')],
        ['C-SCAN', bi('Kế tiếp trên đường quét', 'Next along the sweep'), bi('Một chiều', 'One direction'), bi('Có', 'Yes'), bi('Không', 'No')],
        ['LOOK', bi('Kế tiếp trên đường quét', 'Next along the sweep'), bi('Hai chiều', 'Both directions'), bi('Không', 'No'), bi('Không', 'No')],
        ['C-LOOK', bi('Kế tiếp trên đường quét', 'Next along the sweep'), bi('Một chiều', 'One direction'), bi('Không', 'No'), bi('Không', 'No')],
      ],
    },
    figure: 'scanLook',
    demo: ['disk-scheduling', 5, bi('C-SCAN và LOOK', 'C-SCAN and LOOK')],
    covers: ['st-03', 'st-q18-1', 'st-q18-4', 'st-05'],
  },
  {
    title: bi('Chọn thuật toán lập lịch đĩa', 'Choosing a disk scheduling algorithm'),
    points: [
      bi('**SSTF** phổ biến và "tự nhiên", quãng đường ngắn hơn FCFS, nhưng khi tải nặng dễ bỏ đói yêu cầu ở xa.', '**SSTF** is common and "natural", with a shorter distance than FCFS, but under heavy load it easily starves distant requests.'),
      bi('**SCAN và C-SCAN** (hoặc LOOK, C-LOOK) hoạt động tốt với hệ thống **đọc ghi đĩa nhiều**: đầu đọc quét qua mọi vùng, kể cả ở biên, nên ít gây bỏ đói hơn nhiều so với SSTF.', '**SCAN and C-SCAN** (or LOOK, C-LOOK) perform well in systems with **heavy disk use**: the head sweeps over every area, even the edges, so starvation is much less likely than with SSTF.'),
      bi('Với tải nặng, FCFS giữ đúng thứ tự nhưng tốn nhiều quãng đường; phục vụ yêu cầu mới nhất trước (LIFO) thì yêu cầu cũ có thể bị bỏ đói.', 'Under heavy load, FCFS keeps the order but wastes head movement; serving the newest request first (LIFO) can starve old requests.'),
      bi('Hiệu năng nói chung phụ thuộc vào **số lượng và tính chất của các yêu cầu**. Không có thuật toán tốt nhất cho mọi trường hợp.', 'Performance in general depends on the **number and nature of the requests**. No algorithm is best in every case.'),
      bi('Yêu cầu đĩa còn chịu ảnh hưởng của **phương pháp cấp phát tệp**: tệp cấp phát liên tục cho các yêu cầu gần nhau, còn cấp phát liên kết hoặc theo chỉ mục có thể rải khối khắp đĩa nên đầu đọc di chuyển nhiều hơn.', 'Disk requests are also affected by the **file allocation method**: a contiguously allocated file gives requests close together, while linked or indexed allocation may scatter blocks over the disk and cause more head movement.'),
      bi('Nên cài đặt thuật toán lập lịch đĩa thành **một mô-đun độc lập** của hệ điều hành để **dễ thay thế** bằng thuật toán khác khi cần. Việc này không làm đĩa quay nhanh hơn, cũng không thay cho bộ điều khiển đĩa.', 'The disk scheduling algorithm should be written as **a separate module** of the operating system so that it is **easy to replace** when needed. This does not make the disk spin faster, nor does it replace the disk controller.'),
      bi('**SSTF hoặc LOOK** là lựa chọn hợp lý cho thuật toán ngầm định (mặc định).', '**SSTF or LOOK** is a reasonable choice for the default algorithm.'),
    ],
    covers: ['st-06', 'st-x5'],
  },
  {
    title: bi('Định dạng đĩa và phân vùng', 'Disk formatting and partitions'),
    points: [
      bi('**Bước 1: low-level format (physical format, định dạng vật lý)** chia đĩa thành các **sector** để bộ điều khiển đĩa (disk controller) đọc và ghi được. Mỗi sector gồm phần đầu (header), vùng dữ liệu và phần cuối (trailer) chứa mã sửa lỗi ECC.', '**Step 1: low-level (physical) formatting** divides the disk into **sectors** so that the disk controller can read and write them. Each sector has a header, a data area and a trailer that holds the error-correcting code (ECC).'),
      bi('**Bước 2: chia phân vùng (partition)**. Hệ điều hành chia đĩa thành các partition, mỗi partition là **một nhóm các cylinder** và được dùng như một đĩa riêng.', '**Step 2: partitioning**. The operating system divides the disk into partitions; each partition is **a group of cylinders** and is used as if it were a separate disk.'),
      bi('**Bước 3: logical formatting (định dạng logic)** là **tạo hệ thống tệp** trên phân vùng: ghi các cấu trúc dữ liệu ban đầu của hệ thống tệp lên đĩa.', '**Step 3: logical formatting** means **making a file system** on the partition: the initial file system data structures are written to the disk.'),
      bi('**Dễ nhầm**: chia sector là low-level format, nhóm cylinder là partition, tạo hệ thống tệp là logical formatting. Hệ điều hành phải ghi cấu trúc dữ liệu của mình lên đĩa (bước 2 và 3) thì mới lưu được tệp.', '**Easily confused**: making sectors is low-level formatting, grouping cylinders is partitioning, making a file system is logical formatting. The operating system must record its own data structures on the disk (steps 2 and 3) before it can store files.'),
    ],
    figure: 'diskFormat',
    covers: ['st-x6', 'st-04', 'unv-80', 'unv-82'],
  },
  {
    title: bi('Khối khởi động (boot block)', 'Boot block'),
    points: [
      bi('**Bootstrap** là chương trình chạy đầu tiên khi bật máy. Bản tối giản của nó nằm trong **ROM**; nhiệm vụ là nạp chương trình khởi động đầy đủ hơn từ đĩa.', 'The **bootstrap** is the first program to run when the machine is switched on. A minimal version sits in **ROM**; its job is to load a fuller startup program from the disk.'),
      bi('**Bootstrap loader** là một chương trình nhỏ nằm trên **boot block** của đĩa cứng. Nó nạp nhân hệ điều hành vào bộ nhớ và cho nhân bắt đầu chạy.', 'The **bootstrap loader** is a small program stored in the **boot block** of the hard disk. It loads the operating system kernel into memory and starts it.'),
      bi('**Trình tự khởi động**: bootstrap trong ROM → boot block trên đĩa → bootstrap loader → nhân hệ điều hành.', '**Boot sequence**: bootstrap in ROM → boot block on disk → bootstrap loader → operating system kernel.'),
      bi('Chia làm hai phần vì ROM khó sửa đổi: phần trong ROM giữ thật nhỏ và cố định, còn phần trên đĩa thay đổi được dễ dàng.', 'It is split in two because ROM is hard to change: the ROM part stays tiny and fixed, while the part on disk is easy to change.'),
      bi('**Ví dụ bootstrap loader**: GRUB và LILO của Linux, NTLDR của Windows.', '**Examples of bootstrap loaders**: GRUB and LILO for Linux, NTLDR for Windows.'),
    ],
    demo: ['booting', 3, bi('Trình nạp khởi động', 'The bootloader')],
    covers: ['st-04', 'unv-81'],
  },
  {
    title: bi('Sector hỏng và sector sparing', 'Bad sectors and sector sparing'),
    points: [
      bi('**Sector sparing** là phương pháp xử lý sector hỏng (bad sector): bộ điều khiển đĩa **thay sector hỏng bằng một sector dự phòng**.', '**Sector sparing** is the method for handling bad sectors: the disk controller **replaces a bad sector with a spare one**.'),
      bi('Một số sector dự phòng được chừa sẵn khi định dạng vật lý. Hệ điều hành vẫn dùng số khối logic cũ, bộ điều khiển tự chuyển sang sector thay thế.', 'Some spare sectors are set aside during low-level formatting. The operating system keeps using the same logical block number and the controller redirects it to the replacement.'),
      bi('Sector sparing **không phải** ghi cùng dữ liệu lên hai nơi (đó là mirroring), không phải chừa chỗ cho tệp lớn thêm, và không phải giữ sector đầu cho việc khởi động (đó là boot block).', 'Sector sparing is **not** writing the same data in two places (that is mirroring), not leaving room for files to grow, and not reserving the first sector for booting (that is the boot block).'),
    ],
    covers: ['st-x7'],
  },
  {
    title: bi('RAID', 'RAID'),
    points: [
      bi('**RAID (Redundant Array of Independent Disks)**: ghép nhiều đĩa thành một hệ lưu trữ để tăng **độ tin cậy** và **tốc độ**.', '**RAID (Redundant Array of Independent Disks)**: several disks work as one storage system for better **reliability** and **speed**.'),
      bi('**Mirroring (sao gương)**: ghi cùng một dữ liệu lên hai đĩa. Mục tiêu quan trọng nhất là **phục hồi được dữ liệu khi một đĩa hỏng**; đổi lại tốn gấp đôi dung lượng.', '**Mirroring**: the same data is written to two disks. The most important goal is to **recover the data when a disk fails**; the price is double the space.'),
      bi('**Striping (chia dải)**: chia dữ liệu ra nhiều đĩa để đọc ghi song song. Mục tiêu là **tăng tốc độ vào/ra**; một mình nó không bảo vệ được dữ liệu.', '**Striping**: data is split over several disks and read or written in parallel. The goal is **faster I/O**; on its own it does not protect data.'),
    ],
    table: {
      headers: [bi('Mức', 'Level'), bi('Cách làm', 'Method'), bi('Khi hỏng 1 đĩa', 'When 1 disk fails')],
      rows: [
        ['RAID 0', bi('Striping theo khối, không dư thừa', 'Block striping, no redundancy'), bi('Mất dữ liệu', 'Data is lost')],
        ['RAID 1', 'Mirroring', bi('Đọc từ bản sao', 'Read from the copy')],
        ['RAID 4', bi('Striping theo khối, chẵn lẻ (parity) trên một đĩa riêng', 'Block striping, parity on one separate disk'), bi('Tính lại từ parity', 'Rebuilt from parity')],
        ['RAID 5', bi('Striping theo khối, parity rải trên mọi đĩa', 'Block striping, parity spread over all disks'), bi('Tính lại từ parity', 'Rebuilt from parity')],
        ['RAID 0+1', bi('Striping rồi mirroring: vừa nhanh vừa tin cậy', 'Striping, then mirroring: both fast and reliable'), bi('Đọc từ bản sao', 'Read from the copy')],
      ],
    },
    demo: ['raid', 3, 'RAID 1: mirroring'],
    covers: ['unv-46'],
  },
  {
    title: bi('Tổ chức đĩa của MS-DOS', 'MS-DOS disk layout'),
    points: [
      bi('Từ đầu đĩa trở đi, MS-DOS có bốn vùng theo thứ tự: **boot block → FAT → thư mục gốc → các khối dữ liệu**.', 'From the start of the disk, MS-DOS has four areas in this order: **boot block → FAT → root directory → data blocks**.'),
    ],
    table: {
      headers: [bi('Vùng', 'Area'), bi('Vị trí', 'Position'), bi('Nội dung', 'Contents')],
      rows: [
        ['Boot block', 'Sector 0', bi('Chương trình khởi động', 'Startup program')],
        ['FAT (File Allocation Table)', bi('Bắt đầu từ sector 1', 'Starts at sector 1'), bi('Bảng cấp phát tệp: cho biết khối kế tiếp của mỗi tệp', 'File allocation table: gives the next block of each file')],
        [bi('Thư mục gốc (root directory)', 'Root directory'), bi('Ngay sau FAT', 'Right after the FAT'), bi('Danh sách tệp và thư mục ở mức trên cùng', 'List of top-level files and directories')],
        [bi('Khối dữ liệu (data blocks)', 'Data blocks'), bi('Phần còn lại của đĩa', 'The rest of the disk'), bi('Nội dung tệp và các thư mục con', 'File contents and subdirectories')],
      ],
    },
    covers: [],
  },
  {
    title: bi('Không gian swap', 'Swap space'),
    points: [
      bi('**Không gian swap (swap space)** là vùng **trên đĩa** được dùng như **phần mở rộng của bộ nhớ trong**. Nó chứa phần của tiến trình đang tạm không nằm trong RAM.', '**Swap space** is an area **on disk** used as an **extension of main memory**. It holds the parts of processes that are temporarily not in RAM.'),
      bi('**Có thể đặt ở hai nơi**: trong **hệ thống tệp** (một tệp lớn) hoặc trên **một phân vùng riêng**. Không đặt trong thanh ghi hay ROM.', '**It can be placed in two places**: inside the **file system** (one large file) or on **a separate partition**. Never in registers or ROM.'),
      bi('**Đánh đổi**: trong hệ thống tệp thì dễ tạo và dễ đổi kích thước, nhưng chậm hơn vì phải đi qua thư mục và cấu trúc cấp phát. Phân vùng riêng nhanh hơn vì bỏ qua hệ thống tệp, nhưng kích thước khó thay đổi.', '**Trade-off**: inside the file system it is easy to create and resize but slower, because access goes through directories and allocation structures. A separate partition is faster because it bypasses the file system, but its size is hard to change.'),
      bi('**Swap map (bản đồ swap)**: cấu trúc mà nhân dùng để quản lý việc sử dụng không gian swap, tức phần nào của tiến trình nằm ở đâu trong vùng swap.', '**Swap map**: the structure the kernel uses to manage the use of swap space, that is, which part of a process is where in the swap area.'),
    ],
    covers: ['st-x8', 'st-04'],
  },
  {
    title: bi('Swap map trong UNIX 4.3BSD', 'Swap maps in UNIX 4.3BSD'),
    points: [
      bi('**4.3BSD** cấp phát không gian swap **ngay khi tiến trình bắt đầu**, dành chỗ cho hai phân đoạn: **text segment** (mã chương trình) và **data segment** (dữ liệu). Mỗi phân đoạn có một swap map riêng.', '**4.3BSD** allocates swap space **as soon as a process starts**, reserving room for two segments: the **text segment** (program code) and the **data segment**. Each segment has its own swap map.'),
      bi('**Text segment**: kích thước cố định, nên chia thành các khối **bằng nhau** 512K; riêng khối cuối chỉ chứa phần còn dư nên nhỏ hơn (ví dụ 71K).', '**Text segment**: its size is fixed, so it is split into **equal** 512K chunks; only the last chunk is smaller because it holds the remainder (for example 71K).'),
      bi('**Data segment**: có thể lớn dần khi chạy, nên khối sau **lớn gấp đôi** khối trước: 16K, 32K, 64K, 128K, 256K, …', '**Data segment**: it can grow at run time, so each block is **twice as large** as the previous one: 16K, 32K, 64K, 128K, 256K, …'),
      bi('**Vì sao tăng gấp đôi**: tiến trình nhỏ chỉ dùng khối nhỏ nên ít lãng phí, còn tiến trình lớn chỉ cần ít mục trong map.', '**Why double**: a small process uses only small blocks and wastes little, while a large process needs only a few map entries.'),
    ],
    covers: [],
  },
  {
    title: bi('Giá thiết bị lưu trữ', 'Storage prices'),
    points: [
      bi('Từ đầu những năm 1980 đến năm 2000, giá mỗi MB của **DRAM, đĩa cứng và băng từ** đều giảm hàng trăm đến hàng chục nghìn lần, trong khi dung lượng mỗi thiết bị tăng mạnh.', 'From the early 1980s to 2000 the price per MB of **DRAM, hard disks and tape** fell by hundreds to tens of thousands of times, while the capacity of each device rose sharply.'),
      bi('**DRAM** giảm không đều, có lúc tăng trở lại (khoảng năm 1988), và đến năm 2000 vẫn đắt nhất, khoảng 1 đô la mỗi MB.', '**DRAM** did not fall steadily, even rising again at times (around 1988), and in 2000 it was still the most expensive, at about 1 dollar per MB.'),
      bi('**Đĩa cứng** giảm đều và mạnh nhất: từ khoảng 100 đô la mỗi MB xuống dưới 0,01 đô la. Đến năm 2000, mỗi MB đĩa cứng rẻ hơn cả băng từ.', '**Hard disks** fell most steadily and most sharply: from about 100 dollars per MB to under 0.01 dollars. By 2000, a MB of hard disk was cheaper than a MB of tape.'),
      bi('**Ý nghĩa**: bộ nhớ trong vẫn đắt hơn đĩa hàng trăm lần cho mỗi MB, nên dùng đĩa làm phần mở rộng của bộ nhớ (swap) là hợp lý về chi phí.', '**What it means**: main memory still cost hundreds of times more per MB than disk, so using disk as an extension of memory (swap) makes economic sense.'),
    ],
    covers: [],
  },
];
