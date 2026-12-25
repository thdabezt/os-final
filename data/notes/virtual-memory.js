import { bi } from '../../solvers.js';

export default [
  {
    title: bi('Bộ nhớ ảo là gì', 'What virtual memory is'),
    points: [
      bi('**Bộ nhớ ảo (Virtual memory)** tách bộ nhớ logic mà chương trình nhìn thấy khỏi bộ nhớ vật lý thật.', '**Virtual memory** separates the logical memory seen by the program from the real physical memory.'),
      bi('Chỉ phần đang cần của tiến trình phải ở trong bộ nhớ, nên **tiến trình lớn hơn bộ nhớ trong vẫn chạy được**. Không cần nạp toàn bộ tiến trình trước khi chạy.', 'Only the part of a process that is needed must be in memory, so **a process larger than main memory can still run**. The whole process need not be loaded before it starts.'),
      bi('**Không gian địa chỉ ảo** có thể lớn hơn nhiều so với không gian địa chỉ vật lý. Phần không nằm trong RAM được giữ trên đĩa.', 'The **virtual address space** can be much larger than the physical address space. The part that is not in RAM is kept on disk.'),
      bi('Bộ nhớ ảo cũng giúp **tạo tiến trình hiệu quả hơn**, nhờ copy-on-write và tệp ánh xạ bộ nhớ.', 'Virtual memory also makes **process creation more efficient**, through copy-on-write and memory-mapped files.'),
      bi('Có hai cách cài đặt: **phân trang theo yêu cầu (demand paging)** và **phân đoạn theo yêu cầu (demand segmentation)**.', 'It can be implemented in two ways: **demand paging** and **demand segmentation**.'),
    ],
    covers: ['vm-x12', 'unv-52'],
  },
  {
    title: bi('Phân trang theo yêu cầu (Demand paging)', 'Demand paging'),
    points: [
      bi('**Demand paging**: chỉ đưa một trang vào bộ nhớ khi trang đó thực sự được tham chiếu tới.', '**Demand paging**: a page is brought into memory only when it is actually referenced.'),
      bi('**Lợi ích**: giảm vào/ra, tiết kiệm bộ nhớ, đáp ứng nhanh hơn, phục vụ được nhiều người dùng và tiến trình hơn.', '**Benefits**: less I/O, less memory, faster response, more users and processes served.'),
      bi('Demand paging **vẫn cần bảng trang** và **vẫn có page fault**: page fault chính là cách hệ điều hành biết trang nào phải nạp.', 'Demand paging **still needs a page table** and **still has page faults**: the page fault is how the operating system learns which page to load.'),
      bi('Khi một trang được tham chiếu: tham chiếu sai thì hủy bỏ; tham chiếu đúng nhưng trang chưa ở trong bộ nhớ thì đưa trang vào.', 'When a page is referenced: an invalid reference is aborted; for a valid reference to a page not in memory, the page is brought in.'),
      bi('Các trang được chuyển giữa bộ nhớ và một **vùng đĩa liên tục**: đưa ra là swap out, đưa vào là swap in. Khác swapping cả tiến trình, ở đây đơn vị chuyển là từng trang.', 'Pages move between memory and a **contiguous disk area**: moving out is swap out, moving in is swap in. Unlike swapping a whole process, the unit moved here is a single page.'),
    ],
    covers: ['vm-x1'],
  },
  {
    title: bi('Bit valid–invalid và lỗi trang', 'The valid–invalid bit and the page fault'),
    points: [
      bi('Mỗi phần tử bảng trang có **bit valid–invalid**: 1 (valid) là trang đang ở trong bộ nhớ; 0 (invalid) là trang chưa ở trong bộ nhớ, hoặc địa chỉ không hợp lệ.', 'Each page table entry has a **valid–invalid bit**: 1 (valid) means the page is in memory; 0 (invalid) means the page is not in memory, or the address is illegal.'),
      bi('**Lúc khởi đầu mọi bit đều bằng 0**, vì chưa trang nào được nạp. Do đó lần truy cập đầu tiên vào mỗi trang đều gây page fault.', '**At the start all bits are 0**, because no page has been loaded. So the first access to every page causes a page fault.'),
      bi('**Lỗi trang (Page fault)**: khi đổi địa chỉ mà gặp bit bằng 0, phần cứng sinh một trap (page-fault trap) để hệ điều hành xử lý.', '**Page fault**: when address translation meets a bit equal to 0, the hardware raises a trap (page-fault trap) for the operating system to handle.'),
      bi('Page fault không phải lúc nào cũng là lỗi của chương trình: phần lớn chỉ báo rằng trang chưa được nạp.', 'A page fault is not always a program error: most of them only say that the page has not been loaded yet.'),
    ],
    covers: ['vm-x13'],
  },
  {
    title: bi('Các bước xử lý page fault', 'Steps in handling a page fault'),
    points: [
      bi('**Bước 1, kiểm tra nguyên nhân**: hệ điều hành xem bảng nội bộ để biết tham chiếu là sai địa chỉ hay chỉ là trang chưa ở trong bộ nhớ.', '**Step 1, find the cause**: the operating system checks an internal table to see whether the address is illegal or the page is just not in memory.'),
      bi('**Địa chỉ không hợp lệ** (lỗi do tiến trình): kết thúc tiến trình, không nạp trang nào.', '**Illegal address** (the fault of the process): the process is terminated and no page is loaded.'),
      bi('**Bước 2, tìm frame**: lấy một frame rỗi; nếu không còn thì chọn một trang nạn nhân (victim) để thay.', '**Step 2, find a frame**: take a free frame; if there is none, choose a victim page to replace.'),
      bi('**Bước 3, nạp trang**: đọc trang cần thiết từ đĩa vào frame đó.', '**Step 3, load the page**: read the needed page from disk into that frame.'),
      bi('**Bước 4, sửa bảng trang**: ghi số hiệu frame và đặt bit thành valid.', '**Step 4, update the page table**: write the frame number and set the bit to valid.'),
      bi('**Bước 5, chạy lại lệnh** đã gây ra page fault (restart instruction), vì lệnh đó bị ngắt giữa chừng.', '**Step 5, restart the instruction** that caused the page fault, because it was interrupted halfway.'),
      bi('**Vấn đề hiệu năng**: một lệnh có thể cần nhiều trang cùng lúc, ví dụ một trang chứa lệnh và vài trang chứa dữ liệu, nên có thể gây nhiều page fault liên tiếp.', '**Performance issue**: one instruction may need several pages at once, for example one page for the instruction and a few for its data, so it may cause several page faults in a row.'),
    ],
    covers: ['vm-06', 'vm-x2'],
  },
  {
    title: bi('Hiệu năng của demand paging (EAT)', 'Performance of demand paging (EAT)'),
    points: [
      bi('**Tỷ lệ page fault p** nằm trong khoảng 0 ≤ p ≤ 1. p = 0 là không có page fault; p = 1 là mọi lần truy cập đều gây page fault.', 'The **page-fault rate p** satisfies 0 ≤ p ≤ 1. p = 0 means no page faults; p = 1 means every access causes a page fault.'),
      bi('**Thời gian truy cập hiệu quả**: EAT = (1 − p) × thời gian truy cập bộ nhớ + p × thời gian xử lý page fault.', '**Effective access time**: EAT = (1 − p) × memory access time + p × page-fault service time.'),
      bi('**Thời gian xử lý page fault** = chi phí xử lý trap + [ghi trang bị thay ra đĩa] + đọc trang cần vào + chi phí chạy lại lệnh. Phần trong ngoặc vuông chỉ có khi trang bị thay đã bị ghi sửa.', '**Page-fault service time** = trap overhead + [swap the replaced page out] + swap the needed page in + restart overhead. The part in square brackets occurs only when the replaced page was modified.'),
      bi('Đĩa chậm hơn bộ nhớ rất nhiều, nên chỉ cần p rất nhỏ cũng làm EAT tăng mạnh. Vì vậy mục tiêu là **giữ p càng thấp càng tốt**.', 'The disk is far slower than memory, so even a very small p raises EAT sharply. The goal is therefore to **keep p as low as possible**.'),
    ],
    covers: [],
  },
  {
    title: bi('Tạo tiến trình: Copy-on-Write và tệp ánh xạ bộ nhớ', 'Process creation: Copy-on-Write and memory-mapped files'),
    points: [
      bi('**Copy-on-Write (COW)**: ngay sau `fork()`, tiến trình cha và con **dùng chung các trang** trong bộ nhớ. Chỉ khi một bên ghi vào một trang thì trang đó mới được sao chép.', '**Copy-on-Write (COW)**: right after `fork()`, parent and child **share the same pages** in memory. A page is copied only when one side writes to it.'),
      bi('COW làm việc tạo tiến trình nhanh hơn vì **chỉ trang bị sửa mới bị sao chép**, không phải toàn bộ không gian địa chỉ. Đọc chung thì không cần sao chép.', 'COW makes process creation faster because **only modified pages are copied**, not the whole address space. Shared reading needs no copy.'),
      bi('Với COW, tiến trình con vẫn có bảng trang riêng; các phần tử của nó chỉ trỏ tới cùng frame với tiến trình cha.', 'With COW the child still has its own page table; its entries simply point to the same frames as the parent.'),
      bi('Trang rỗi để tạo bản sao được lấy từ một tập hợp (pool) các trang đã được **xóa trắng bằng số 0**, để không lộ dữ liệu cũ.', 'Free pages for the copies come from a pool of pages that were **filled with zeros**, so that no old data leaks.'),
      bi('**Tệp ánh xạ bộ nhớ (Memory-mapped file)**: ánh xạ khối đĩa của tệp vào trang trong bộ nhớ, để đọc và ghi tệp như đọc và ghi bộ nhớ.', '**Memory-mapped file**: disk blocks of a file are mapped to pages in memory, so the file is read and written like memory.'),
      bi('Ban đầu tệp được đọc bằng demand paging: mỗi lần nạp một phần có cỡ bằng một trang. Các thao tác sau đó là truy cập bộ nhớ thông thường, đơn giản hơn gọi `read()` và `write()`.', 'The file is first read by demand paging: one page-sized part at a time. Later operations are ordinary memory accesses, simpler than calling `read()` and `write()`.'),
      bi('Nhiều tiến trình có thể **ánh xạ chung một tệp**, nhờ đó dùng chung các trang trong bộ nhớ.', 'Several processes can **map the same file**, and so share its pages in memory.'),
    ],
    covers: ['vm-03', 'vm-x3', 'unv-51'],
  },
  {
    title: bi('Thay thế trang và modify bit', 'Page replacement and the modify bit'),
    points: [
      bi('**Thay thế trang (Page replacement)** xảy ra khi có page fault mà **không còn frame rỗi**: chọn một trang hiện không dùng, đưa nó ra để lấy frame. Nhờ vậy hệ thống không cấp phát vượt quá số frame đang có (over-allocation).', '**Page replacement** happens when there is a page fault and **no free frame**: a page not currently in use is chosen and moved out to get its frame. This keeps the system from over-allocating memory.'),
      bi('Nhiều trang có thể phải được đưa vào bộ nhớ tại cùng một thời điểm, và một trang bị đưa ra có thể phải nạp lại. Vì vậy cần thuật toán thay trang cho **ít page fault nhất** để hạn chế vào/ra.', 'Many pages may have to be brought in at the same time, and a page moved out may have to be loaded again. So the replacement algorithm should give the **fewest page faults** to limit I/O.'),
      bi('**Các bước cơ bản**: (1) tìm vị trí trang cần nạp trên đĩa; (2) tìm frame rỗi, nếu không có thì dùng thuật toán thay trang để chọn trang nạn nhân, **ghi trang đó ra đĩa trước tiên nếu modify bit = 1**, rồi mới cập nhật bảng trang; (3) đọc trang mới vào frame đó và cập nhật bảng trang, bảng frame; (4) chạy tiếp tiến trình.', '**Basic steps**: (1) find the needed page on disk; (2) find a free frame, or use a replacement algorithm to pick a victim page, **write it to disk first if its modify bit = 1**, and only then update the page table; (3) read the new page into that frame and update the page table and the frame table; (4) continue the process.'),
      bi('Khi đưa trang nạn nhân ra, bit của nó trong bảng trang được đổi thành invalid; trang mới nạp vào thì được đặt valid.', 'When the victim page is moved out, its bit in the page table is changed to invalid; the page just loaded is set to valid.'),
      bi('**Modify bit (dirty bit)** cho biết trang đã bị ghi sửa kể từ khi được nạp. Chỉ trang có modify bit = 1 mới phải ghi lại ra đĩa khi bị thay; trang chưa sửa thì bản trên đĩa vẫn đúng nên bỏ qua được bước ghi.', '**Modify bit (dirty bit)** tells whether the page was written since it was loaded. Only a page with modify bit = 1 must be written back to disk when replaced; for an unmodified page the copy on disk is still correct, so the write is skipped.'),
      bi('Lợi ích của modify bit là **giảm vào/ra**. Nó khác bit valid–invalid (trang có trong bộ nhớ không) và khác bit bảo vệ (được đọc, ghi, thực thi không).', 'The benefit of the modify bit is **less I/O**. It differs from the valid–invalid bit (is the page in memory) and from the protection bits (may it be read, written, executed).'),
      bi('Thay thế trang là yếu tố xóa đi khác biệt giữa bộ nhớ ảo và bộ nhớ thật: nhờ nó, tiến trình lớn hơn bộ nhớ trong vẫn chạy được.', 'Page replacement removes the difference between virtual and real memory: thanks to it a process larger than main memory can run.'),
    ],
    covers: ['vm-01', 'vm-06', 'unv-53', 'unv-54', 'unv-86'],
  },
  {
    title: bi('Đánh giá thuật toán thay trang; FIFO và nghịch lý Belady', 'Evaluating replacement algorithms; FIFO and the Belady anomaly'),
    points: [
      bi('**Thuật toán tốt là thuật toán có tỷ lệ page fault thấp nhất**. Để đánh giá, chạy nó trên một chuỗi tham chiếu (reference string) và đếm số page fault.', '**A good algorithm has the lowest page-fault rate**. To evaluate it, run it on a reference string and count the page faults.'),
      bi('Thông thường, càng nhiều frame thì càng ít page fault: lúc đầu giảm nhanh, sau đó gần như không giảm nữa.', 'Normally, more frames mean fewer page faults: the number drops fast at first and then levels off.'),
      bi('**FIFO** thay trang được **nạp vào bộ nhớ sớm nhất**, bất kể trang đó có còn hay dùng không. Dễ cài đặt nhưng có thể đuổi nhầm trang đang cần.', '**FIFO** replaces the page that was **loaded into memory earliest**, no matter how often it is still used. It is easy to implement but may evict a page that is still needed.'),
      bi('**Nghịch lý Belady (Belady’s anomaly)**: tăng số frame nhưng số page fault lại tăng. Xảy ra ở **FIFO**, ví dụ chuỗi 1, 2, 3, 4, 1, 2, 5, 1, 2, 3, 4, 5 có 9 page fault với 3 frame nhưng 10 page fault với 4 frame.', '**Belady’s anomaly**: more frames but more page faults. It occurs with **FIFO**, for example the string 1, 2, 3, 4, 1, 2, 5, 1, 2, 3, 4, 5 gives 9 page faults with 3 frames but 10 page faults with 4 frames.'),
      bi('**Optimal và LRU không bị nghịch lý Belady**, vì chúng là thuật toán ngăn xếp (stack algorithms): các trang có mặt với n frame luôn cũng có mặt khi có n + 1 frame.', '**Optimal and LRU never show the Belady anomaly**, because they are stack algorithms: the pages in memory with n frames are always also in memory with n + 1 frames.'),
    ],
    covers: ['vm-02'],
  },
  {
    title: bi('Thuật toán tối ưu (Optimal)', 'The Optimal algorithm'),
    points: [
      bi('**Optimal** thay trang **sẽ không được dùng trong khoảng thời gian dài nhất** sắp tới. Nó nhìn về tương lai, không xét trang nào được nạp trước.', '**Optimal** replaces the page that **will not be used for the longest time** in the future. It looks ahead and does not care which page was loaded first.'),
      bi('Optimal cho **ít page fault nhất** trong mọi thuật toán.', 'Optimal gives the **fewest page faults** of all algorithms.'),
      bi('Khó dùng trong thực tế vì phải **biết trước các tham chiếu trong tương lai**. Vì vậy nó chủ yếu làm mốc để so sánh các thuật toán khác.', 'It is hard to use in practice because it must **know future references in advance**. So it mainly serves as a yardstick for other algorithms.'),
    ],
    covers: ['vm-x4', 'vm-08', 'unv-87'],
  },
  {
    title: bi('LRU và hai cách cài đặt', 'LRU and its two implementations'),
    points: [
      bi('**LRU (Least Recently Used)** thay trang **lâu nhất chưa được sử dụng**. Nó dùng quá khứ để đoán tương lai, nên không cần biết trước tham chiếu như Optimal.', '**LRU (Least Recently Used)** replaces the page that **has not been used for the longest time**. It uses the past to predict the future, so unlike Optimal it needs no future knowledge.'),
      bi('**Khác FIFO**: FIFO xét thời điểm trang được **nạp**, LRU xét thời điểm trang được **dùng gần nhất**.', '**Different from FIFO**: FIFO looks at when the page was **loaded**, LRU at when it was **last used**.'),
      bi('**Cài đặt bằng biến đếm (counter)**: mỗi trang có một biến đếm; mỗi khi trang được truy cập thì chép giá trị đồng hồ vào đó. Khi cần thay thì chọn trang có giá trị nhỏ nhất, nên phải tìm trong danh sách trang.', '**Counter implementation**: each page has a counter; on every access the clock value is copied into it. To replace, the page with the smallest value is chosen, so the list of pages must be searched.'),
      bi('**Cài đặt bằng ngăn xếp (stack)**: lưu số hiệu trang trong danh sách móc nối kép; trang được tham chiếu thì chuyển lên đỉnh. Trang lâu không dùng nhất luôn ở đáy, nên khi thay **không phải tìm kiếm**.', '**Stack implementation**: page numbers are kept in a doubly linked list; a referenced page moves to the top. The least recently used page is always at the bottom, so **no search** is needed when replacing.'),
      bi('Hai cách chọn cùng một trang nên cho **cùng số page fault**; chỉ khác nhau về chi phí. Cả hai đều phải cập nhật ở mỗi lần tham chiếu.', 'Both choose the same page, so they give the **same number of page faults**; only the cost differs. Both must update something on every reference.'),
    ],
    table: {
      headers: [bi('Cài đặt LRU', 'LRU implementation'), bi('Khi trang được tham chiếu', 'When a page is referenced'), bi('Khi cần thay trang', 'When a page must be replaced')],
      rows: [
        [bi('Biến đếm', 'Counter'), bi('Ghi giá trị đồng hồ vào biến đếm', 'Write the clock value into the counter'), bi('Phải tìm giá trị nhỏ nhất', 'Must search for the smallest value')],
        [bi('Ngăn xếp', 'Stack'), bi('Chuyển trang lên đỉnh', 'Move the page to the top'), bi('Lấy trang ở đáy, không tìm kiếm', 'Take the page at the bottom, no search')],
      ],
    },
    covers: ['vm-x5', 'vm-08'],
  },
  {
    title: bi('LRU xấp xỉ: bit tham chiếu và Second-Chance', 'LRU approximation: reference bit and Second-Chance'),
    points: [
      bi('**Bit tham chiếu (Reference bit)**: mỗi trang có 1 bit, khởi tạo bằng 0, được đặt bằng 1 khi trang được tham chiếu. Thay trang có bit bằng 0.', '**Reference bit**: each page has 1 bit, initially 0, set to 1 when the page is referenced. A page with bit 0 is replaced.'),
      bi('**Hạn chế của bit tham chiếu**: chỉ biết trang đã được dùng hay chưa, **không biết thứ tự sử dụng** của các trang. Vì vậy nó chỉ xấp xỉ LRU.', '**Limit of the reference bit**: it tells only whether a page was used, **not the order of use**. That is why it only approximates LRU.'),
      bi('**Second-Chance** là **FIFO có thêm bit tham chiếu**. Xét trang theo thứ tự thời gian: bit bằng 0 thì thay; bit bằng 1 thì đặt lại về 0, giữ trang thêm một lượt và xét trang tiếp theo.', '**Second-Chance** is **FIFO plus a reference bit**. Pages are examined in time order: with bit 0 the page is replaced; with bit 1 the bit is reset to 0, the page stays for another round and the next page is examined.'),
      bi('Cài đặt bằng **bộ đệm vòng (circular buffer)** với một con trỏ, nên còn gọi là thuật toán đồng hồ (**Clock**).', 'It is implemented with a **circular buffer** and a pointer, so it is also called the **Clock** algorithm.'),
      bi('**Khi page hit**: chỉ đặt R = 1, con trỏ **không di chuyển**. Quy ước thường dùng: trang vừa nạp cũng có R = 1.', '**On a page hit**: only set R = 1; the pointer **does not move**. Common convention: a page just loaded also has R = 1.'),
      bi('**Khi cần thay**: gặp trang có R = 1 thì đặt R = 0 và chuyển con trỏ sang frame kế tiếp; gặp R = 0 thì thay trang đó. Nạp hoặc thay xong, con trỏ chuyển sang frame kế tiếp theo vòng tròn.', '**When replacing**: at a page with R = 1, set R = 0 and move the pointer to the next frame; at R = 0, replace that page. After loading or replacing, the pointer moves to the next frame around the circle.'),
      bi('Nếu mọi trang đều có R = 1, con trỏ đi hết một vòng, xóa mọi bit rồi thay trang đầu tiên: lúc đó Second-Chance giống hệt FIFO.', 'If every page has R = 1, the pointer goes once around, clears all bits and replaces the first page: Second-Chance then behaves exactly like FIFO.'),
    ],
    covers: ['vm-x6', 'vm-x7', 'vm-04'],
  },
  {
    title: bi('Thuật toán đếm LFU, MFU và bảng so sánh', 'Counting algorithms LFU, MFU and a comparison table'),
    points: [
      bi('**Thuật toán đếm** dùng biến đếm ghi **số lần** trang được tham chiếu. Khác LRU, vốn xét **thời điểm** dùng gần nhất.', '**Counting algorithms** keep a counter of the **number of times** a page was referenced. This differs from LRU, which looks at the **time** of last use.'),
      bi('**LFU (Least Frequently Used)** thay trang có biến đếm **nhỏ nhất**, vì cho rằng trang hay dùng sẽ có biến đếm lớn.', '**LFU (Least Frequently Used)** replaces the page with the **smallest** count, assuming that an active page has a large count.'),
      bi('**MFU (Most Frequently Used)** thay trang có biến đếm **lớn nhất**, vì cho rằng trang có biến đếm nhỏ là trang vừa mới được nạp và sẽ còn dùng.', '**MFU (Most Frequently Used)** replaces the page with the **largest** count, assuming that a page with a small count was just loaded and will still be used.'),
    ],
    table: {
      headers: [bi('Thuật toán', 'Algorithm'), bi('Trang bị thay', 'Page replaced'), bi('Xét theo', 'Looks at'), bi('Ghi nhớ', 'Remember')],
      rows: [
        ['FIFO', bi('Được nạp sớm nhất', 'Loaded earliest'), bi('Thời điểm nạp', 'Load time'), bi('Có nghịch lý Belady', 'Has the Belady anomaly')],
        ['Optimal', bi('Lâu nhất nữa mới dùng lại', 'Used again furthest in the future'), bi('Tương lai', 'The future'), bi('Ít page fault nhất, khó cài đặt', 'Fewest page faults, hard to implement')],
        ['LRU', bi('Lâu nhất chưa được dùng', 'Unused for the longest time'), bi('Thời điểm dùng gần nhất', 'Time of last use'), bi('Không có nghịch lý Belady', 'No Belady anomaly')],
        ['Second-Chance', bi('Cũ nhất có R = 0', 'Oldest with R = 0'), bi('Thời điểm nạp và bit R', 'Load time and bit R'), bi('FIFO có thêm bit tham chiếu', 'FIFO plus a reference bit')],
        ['LFU', bi('Biến đếm nhỏ nhất', 'Smallest count'), bi('Số lần tham chiếu', 'Number of references'), bi('Ngược với MFU', 'Opposite of MFU')],
        ['MFU', bi('Biến đếm lớn nhất', 'Largest count'), bi('Số lần tham chiếu', 'Number of references'), bi('Giữ trang vừa được nạp', 'Keeps pages just loaded')],
      ],
    },
    covers: ['vm-08', 'vm-02'],
  },
  {
    title: bi('Cấp phát frame cho tiến trình', 'Allocating frames to processes'),
    points: [
      bi('Mỗi tiến trình cần một **số frame tối thiểu** mới chạy được, vì một lệnh có thể tham chiếu nhiều trang cùng lúc.', 'Each process needs a **minimum number of frames** to run, because one instruction may reference several pages at once.'),
      bi('**Cấp phát cố định** có hai kiểu: **bình đẳng (equal)** chia đều số frame cho các tiến trình; **theo tỷ lệ (proportional)** chia theo **kích thước** tiến trình.', '**Fixed allocation** has two kinds: **equal** gives every process the same number of frames; **proportional** divides them by process **size**.'),
      bi('**Công thức tỷ lệ**: a_i = (s_i / S) × m, với s_i là cỡ của tiến trình Pi, S là tổng cỡ mọi tiến trình, m là tổng số frame. Thời điểm đến, số luồng hay CPU burst không ảnh hưởng.', '**Proportional formula**: a_i = (s_i / S) × m, where s_i is the size of process Pi, S the total size of all processes and m the total number of frames. Arrival time, number of threads and CPU burst play no part.'),
      bi('**Cấp phát ưu tiên (Priority allocation)**: cũng chia theo tỷ lệ nhưng dựa vào **độ ưu tiên** thay vì cỡ tiến trình.', '**Priority allocation**: also proportional, but based on **priority** instead of size.'),
      bi('Với cấp phát ưu tiên, khi Pi bị page fault, có thể thay một frame **của chính Pi** hoặc của **tiến trình có độ ưu tiên thấp hơn**, không bao giờ của tiến trình ưu tiên cao hơn.', 'With priority allocation, when Pi has a page fault, the frame replaced may belong to **Pi itself** or to a **process with lower priority**, never to one with higher priority.'),
    ],
    covers: ['vm-x8', 'vm-x9'],
  },
  {
    title: bi('Thay thế tổng thể và thay thế cục bộ', 'Global and local replacement'),
    points: [
      bi('Hai cách này nói về **phạm vi chọn trang nạn nhân**, không phải về thuật toán: FIFO, LRU hay thuật toán khác đều dùng được với cả hai, và cả hai đều cần bảng trang.', 'These two are about the **range in which a victim is chosen**, not about the algorithm: FIFO, LRU and others work with both, and both need page tables.'),
    ],
    table: {
      headers: [bi('Tiêu chí', 'Criterion'), bi('Tổng thể (Global)', 'Global'), bi('Cục bộ (Local)', 'Local')],
      rows: [
        [bi('Chọn trang nạn nhân từ', 'Victim chosen from'), bi('Mọi frame, kể cả của tiến trình khác', 'All frames, including those of other processes'), bi('Chỉ các frame của chính tiến trình đó', 'Only the frames of that process')],
        [bi('Số frame của tiến trình', 'Frames of a process'), bi('Thay đổi trong lúc chạy', 'Changes while running'), bi('Giữ nguyên', 'Stays the same')],
        [bi('Ưu điểm', 'Advantage'), bi('Thông lượng thường cao hơn', 'Usually higher throughput'), bi('Cô lập: tiến trình này không lấy frame của tiến trình khác', 'Isolation: one process cannot take frames of another')],
        [bi('Nhược điểm', 'Drawback'), bi('Tỷ lệ page fault của tiến trình bị tiến trình khác ảnh hưởng', 'The page-fault rate of a process depends on other processes'), bi('Không tận dụng được frame ít dùng của tiến trình khác', 'Cannot use rarely used frames of other processes')],
      ],
    },
    covers: ['vm-07', 'unv-55'],
  },
  {
    title: bi('Thrashing: định nghĩa, nguyên nhân, cách hạn chế', 'Thrashing: definition, cause, remedies'),
    points: [
      bi('**Thrashing**: tiến trình luôn bận đưa trang vào và ra (swap-in, swap-out) thay vì chạy lệnh.', '**Thrashing**: a process is always busy swapping pages in and out instead of executing instructions.'),
      bi('**Nguyên nhân**: tiến trình không có đủ frame cho các trang đang cần, nên tỷ lệ page fault rất cao. Trên cả hệ thống: tổng nhu cầu frame lớn hơn số frame khả dụng.', '**Cause**: a process does not have enough frames for the pages it needs, so its page-fault rate is very high. For the whole system: the total demand for frames exceeds the available frames.'),
      bi('**Vòng luẩn quẩn**: page fault nhiều → tiến trình chờ đĩa → CPU rảnh → hệ điều hành tưởng thiếu việc nên **tăng mức đa chương trình** → càng thiếu frame → page fault càng nhiều.', '**Vicious circle**: many page faults → processes wait for the disk → the CPU is idle → the operating system thinks there is too little work and **raises the degree of multiprogramming** → even fewer frames each → even more page faults.'),
      bi('**Đồ thị**: khi tăng mức đa chương trình, mức sử dụng CPU tăng dần đến một đỉnh, rồi **giảm đột ngột** khi thrashing bắt đầu.', '**Graph**: as the degree of multiprogramming grows, CPU utilization rises to a peak, then **drops sharply** once thrashing begins.'),
      bi('**Thay thế cục bộ hoặc thay thế theo ưu tiên** chỉ hạn chế được thrashing (cục bộ: không lấy frame của tiến trình khác; theo ưu tiên: chỉ lấy của tiến trình ưu tiên thấp hơn), chưa giải quyết tốt, vì tiến trình thiếu frame vẫn thrashing.', '**Local or priority replacement** only limits thrashing (local: no frames are taken from other processes; priority: only from lower-priority ones); it does not solve it well, because a process short of frames still thrashes.'),
      bi('**Cách xử lý đúng**: cấp đủ frame cho vùng cục bộ của mỗi tiến trình (mô hình working-set) và **tạm dừng một số tiến trình** khi không đủ. Nạp thêm tiến trình thì càng nặng; đổi sang FIFO không giúp được gì.', '**Right remedy**: give each process enough frames for its locality (working-set model) and **suspend some processes** when there are not enough. Loading more processes makes it worse; switching to FIFO does not help.'),
    ],
    covers: ['vm-05', 'vm-x10', 'unv-89'],
  },
  {
    title: bi('Tính cục bộ và mô hình working-set', 'Locality and the working-set model'),
    points: [
      bi('**Vùng cục bộ (Locality)** là tập các trang được dùng cùng nhau trong một giai đoạn. Khi chạy, tiến trình chuyển từ vùng cục bộ này sang vùng khác; các vùng này do cấu trúc chương trình và cấu trúc dữ liệu quyết định.', 'A **locality** is a set of pages used together during a phase. While running, a process moves from one locality to another; localities are determined by the program structure and the data structures.'),
      bi('**Cửa sổ Δ** là số lần tham chiếu trang gần nhất được xét. **Working-set** là tập các trang (khác nhau) được dùng trong Δ lần gần nhất đó.', 'The **window Δ** is the number of most recent page references considered. The **working set** is the set of (distinct) pages used in those last Δ references.'),
      bi('**WSSi** là cỡ working-set của tiến trình Pi, tức số frame Pi đang cần. Nó phụ thuộc vào Δ và thay đổi theo thời gian khi tiến trình đổi vùng cục bộ.', '**WSSi** is the working-set size of process Pi, that is, the number of frames Pi needs now. It depends on Δ and changes over time as the process changes locality.'),
      bi('**D = Σ WSSi** là tổng số frame mà mọi tiến trình cần; **m** là tổng số frame khả dụng. **D > m thì xảy ra thrashing**.', '**D = Σ WSSi** is the total number of frames needed by all processes; **m** is the total number of available frames. **If D > m, thrashing occurs**.'),
      bi('**Chính sách**: khi D > m, tạm dừng (suspend) một số tiến trình để D ≤ m.', '**Policy**: when D > m, suspend some processes so that D ≤ m.'),
    ],
    table: {
      headers: [bi('Chọn Δ', 'Choice of Δ'), bi('Hậu quả', 'Effect')],
      rows: [
        [bi('Quá nhỏ', 'Too small'), bi('Không phản ánh đủ vùng cục bộ, thiếu trang đang cần', 'Does not cover the whole locality, needed pages are missing')],
        [bi('Quá lớn', 'Too large'), bi('Gộp nhiều vùng cục bộ khác nhau', 'Covers several different localities')],
        ['Δ = ∞', bi('Là toàn bộ các trang tiến trình đã dùng', 'Is the set of all pages the process has used')],
      ],
    },
    covers: ['vm-05', 'vm-x11'],
  },
];
