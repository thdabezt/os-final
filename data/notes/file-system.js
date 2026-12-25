import { bi } from '../../solvers.js';

export default [
  {
    title: bi('Khái niệm, cấu trúc và thuộc tính tệp', 'File concept, structure and attributes'),
    points: [
      bi('**Tệp (File)** là đơn vị lưu trữ logic: một tập thông tin có liên quan, được lưu trên thiết bị lưu trữ ngoài (đĩa). Với chương trình, tệp là một không gian địa chỉ logic liên tục.', 'A **file** is a logical storage unit: a collection of related information kept on secondary storage (disk). To a program, a file is a contiguous logical address space.'),
      bi('**Hai kiểu nội dung**: dữ liệu (số, ký tự, nhị phân) và chương trình.', '**Two kinds of content**: data (numeric, character, binary) and programs.'),
      bi('**Cấu trúc tệp** có ba mức: chuỗi các từ hoặc byte; bản ghi đơn giản (gồm các dòng, độ dài cố định hoặc thay đổi); cấu trúc phức tạp (tài liệu có khuôn dạng, tệp nạp có định vị lại). Hệ điều hành và chương trình quyết định cấu trúc này.', '**File structure** has three levels: a sequence of words or bytes; simple records (lines, fixed or variable length); complex structures (formatted documents, relocatable load files). The operating system and the program decide the structure.'),
      bi('**Thuộc tính tệp**: Name (tên, dạng người đọc được), Type (kiểu, cần cho chương trình và hệ điều hành), Location (vị trí trên thiết bị), Size (cỡ hiện tại), Protection (quyền truy cập), Time, date và user ID (thời gian và người dùng).', '**File attributes**: Name (human-readable), Type (needed by programs and the operating system), Location (position on the device), Size (current size), Protection (access rights), Time, date and user ID.'),
      bi('Thuộc tính của tệp được lưu trong **cấu trúc thư mục** trên đĩa, không nằm trong nội dung của tệp.', 'File attributes are kept in the **directory structure** on disk, not inside the content of the file.'),
    ],
    covers: ['unv-74'],
  },
  {
    title: bi('Kiểu tệp và phần mở rộng', 'File types and extensions'),
    points: [
      bi('**Phần mở rộng (Extension)** trong tên tệp cho người dùng và hệ điều hành biết kiểu tệp và cách dùng nó.', 'The **extension** in a file name tells the user and the operating system the type of the file and how to use it.'),
    ],
    table: {
      headers: [bi('Kiểu tệp', 'File type'), bi('Phần mở rộng', 'Extension'), bi('Chức năng', 'Function')],
      rows: [
        [bi('Thực thi (executable)', 'Executable'), bi('exe, com, bin hoặc không có', 'exe, com, bin or none'), bi('Chương trình mã máy, chạy được ngay', 'Machine-language program, ready to run')],
        [bi('Đối tượng (object)', 'Object'), 'obj, o', bi('Đã dịch ra mã máy, chưa liên kết', 'Compiled to machine code, not linked')],
        [bi('Mã nguồn (source code)', 'Source code'), 'c, cc, java, pas, asm', bi('Mã nguồn của các ngôn ngữ', 'Source code in various languages')],
        ['Batch', 'bat, sh', bi('Lệnh cho trình thông dịch lệnh', 'Commands for the command interpreter')],
        [bi('Văn bản (text)', 'Text'), 'txt, doc', bi('Dữ liệu văn bản, tài liệu', 'Textual data, documents')],
        [bi('Soạn thảo (word processor)', 'Word processor'), 'wp, tex, rtf, doc', bi('Định dạng của các trình soạn thảo', 'Formats of word processors')],
        [bi('Thư viện (library)', 'Library'), 'lib, a, so, dll', bi('Thư viện hàm cho lập trình viên', 'Libraries of routines for programmers')],
        [bi('In hoặc xem (print or view)', 'Print or view'), 'ps, pdf, jpg', bi('Tệp ASCII hoặc nhị phân để in hay xem', 'ASCII or binary file for printing or viewing')],
        [bi('Lưu trữ (archive)', 'Archive'), 'arc, zip, tar', bi('Nhiều tệp gộp thành một, có thể nén', 'Several files grouped into one, may be compressed')],
        ['Multimedia', 'mpeg, mov, rm', bi('Âm thanh, hình ảnh ở dạng nhị phân', 'Audio or video in binary form')],
      ],
    },
    covers: ['unv-28'],
  },
  {
    title: bi('Các thao tác trên tệp', 'File operations'),
    points: [
      bi('**Phân biệt ba thao tác**: truncate xóa dữ liệu nhưng **giữ lại tệp** cùng các thuộc tính; delete xóa **cả tệp** và mục của nó trong thư mục; seek chỉ **dời con trỏ**, không xóa gì.', '**Tell these three apart**: truncate erases the data but **keeps the file** and its attributes; delete removes **the whole file** and its directory entry; seek only **moves the pointer** and erases nothing.'),
    ],
    table: {
      headers: [bi('Thao tác', 'Operation'), bi('Tác dụng', 'Effect')],
      rows: [
        ['Create', bi('Tạo tệp mới', 'Create a new file')],
        ['Write', bi('Ghi vào tệp', 'Write to the file')],
        ['Read', bi('Đọc từ tệp', 'Read from the file')],
        ['Seek', bi('Định vị lại con trỏ tệp', 'Reposition the file pointer')],
        ['Delete', bi('Xóa tệp', 'Delete the file')],
        ['Truncate', bi('Xóa dữ liệu hiện có, giữ lại tệp', 'Erase the current data, keep the file')],
        ['Open(Fi)', bi('Tìm Fi trong thư mục và đưa nội dung của Fi vào bộ nhớ (chính xác là nội dung mục thư mục của Fi)', 'Find Fi in the directory and bring the content of Fi into memory (strictly, its directory entry)')],
        ['Close(Fi)', bi('Đưa nội dung của Fi trong bộ nhớ ra đĩa', 'Move the content of Fi from memory to disk')],
      ],
    },
    covers: ['fs-x1', 'unv-29'],
  },
  {
    title: bi('Bảng mở tệp và khóa tệp', 'Open-file table and file locking'),
    points: [
      bi('Khi một tệp được mở, hệ điều hành giữ 4 thông tin về nó trong **bảng mở tệp (open-file table)**: con trỏ tệp, biến đếm số lần mở, vị trí trên đĩa và quyền truy cập.', 'When a file is opened, the operating system keeps 4 pieces of information in the **open-file table**: file pointer, file-open count, disk location and access rights.'),
      bi('**Con trỏ tệp (File pointer)**: vị trí đọc/ghi cuối cùng, riêng cho từng tiến trình đang mở tệp.', '**File pointer**: the last read/write position, separate for each process that has the file open.'),
      bi('**Biến đếm số lần mở (File-open count)**: tăng khi mở, giảm khi đóng. Khi **tiến trình cuối cùng đóng tệp**, biến đếm về 0 và mục của tệp được xóa khỏi bảng mở tệp. Nó không giới hạn số tiến trình được đọc tệp.', '**File-open count**: goes up on open and down on close. When **the last process closes the file**, the count reaches 0 and the entry is removed from the open-file table. It does not limit how many processes may read the file.'),
      bi('**Vị trí trên đĩa (Disk location)**: thông tin để truy cập dữ liệu của tệp mà không phải tìm lại trong thư mục.', '**Disk location**: the information used to reach the data of the file without searching the directory again.'),
      bi('**Quyền truy cập (Access rights)**: tiến trình đó được làm gì với tệp.', '**Access rights**: what this process may do with the file.'),
      bi('**Mở tệp có khóa (File locking)**: một số hệ điều hành có, dùng để điều khiển truy cập đồng thời đến cùng một tệp.', '**File locking**: offered by some operating systems to control concurrent access to the same file.'),
      bi('**Khóa bắt buộc (Mandatory lock)** có tính toàn cục: **hệ điều hành cưỡng chế**, tiến trình khác không vào được dù có kiểm tra khóa hay không.', '**Mandatory lock** is global: **the operating system enforces it**, and other processes are kept out whether or not they check the lock.'),
      bi('**Khóa hợp tác (Advisory lock)**: các **tiến trình tự kiểm tra và tuân theo**. Tiến trình không kiểm tra khóa vẫn truy cập được tệp.', '**Advisory lock** is cooperative: **processes check and obey it themselves**. A process that does not check the lock can still access the file.'),
    ],
    covers: ['fs-03', 'fs-x2', 'fs-04', 'unv-27', 'unv-30', 'unv-32'],
  },
  {
    title: bi('Các phương pháp truy cập', 'Access methods'),
    points: [
      bi('**Truy cập tuần tự (Sequential access)**: đọc hoặc ghi lần lượt từ vị trí hiện tại về phía cuối tệp; muốn quay lại thì phải tua về đầu (reset, rewind). Ghi thì nối tiếp vào cuối, sau lần ghi cuối không còn gì để đọc tiếp.', '**Sequential access**: read or write in order from the current position toward the end; to go back, the file must be rewound (reset). Writes go to the end, and after the last write there is nothing further to read.'),
      bi('**Truy cập trực tiếp (Direct access)**: nhảy thẳng tới khối n, với n là **số hiệu khối tương đối** (relative block number), tính từ đầu tệp.', '**Direct access**: jump straight to block n, where n is the **relative block number**, counted from the start of the file.'),
      bi('Truy cập trực tiếp **mô phỏng được** truy cập tuần tự bằng một biến cp giữ vị trí hiện tại: reset là cp = 0; read next là đọc khối cp rồi tăng cp thêm 1; write next tương tự. **Position to n** (giống seek) chỉ chuyển con trỏ tới khối n, không đọc hay ghi dữ liệu.', 'Direct access **can simulate** sequential access with a variable cp for the current position: reset is cp = 0; read next reads block cp and then adds 1 to cp; write next is similar. **Position to n** (like seek) only moves the pointer to block n, without reading or writing data.'),
      bi('**Tệp chỉ số (Index file)**: chứa khóa (ví dụ họ tên) và số hiệu bản ghi. Tìm khóa trong tệp chỉ số trước, rồi truy cập trực tiếp tới bản ghi trong tệp dữ liệu (relative file).', '**Index file**: holds a key (for example a last name) and a record number. The key is found in the index file first, then the record in the data file (relative file) is accessed directly.'),
    ],
    table: {
      headers: [bi('Phương pháp', 'Method'), bi('Thao tác', 'Operations')],
      rows: [
        [bi('Tuần tự', 'Sequential'), 'read next, write next, reset'],
        [bi('Trực tiếp', 'Direct'), 'read n, write n, position to n, read next, write next, rewrite n'],
      ],
    },
    covers: ['fs-x3', 'unv-72'],
  },
  {
    title: bi('Thư mục: nội dung, thao tác, mục tiêu tổ chức', 'Directories: content, operations, design goals'),
    points: [
      bi('**Thư mục (Directory)** là tập các nút (node) chứa thông tin về tất cả các tệp. Cả thư mục và tệp đều nằm **trên đĩa**; bản sao lưu của chúng có thể để trên băng từ.', 'A **directory** is a set of nodes holding information about all files. Both the directory and the files are **on disk**; their backups may be kept on tape.'),
      bi('**Phân vùng (Partition)**: mỗi phân vùng có thư mục và các tệp riêng. Một đĩa có thể chia thành nhiều phân vùng, và một phân vùng cũng có thể trải trên nhiều đĩa.', '**Partition**: each partition has its own directory and files. One disk may be split into several partitions, and one partition may also span several disks.'),
      bi('**Một mục thư mục** gồm: tên, kiểu, địa chỉ, độ dài hiện tại, độ dài lớn nhất, thời gian truy cập cuối (phục vụ lưu trữ), thời gian cập nhật cuối (phục vụ sao lưu, dump), ID của chủ tệp, thông tin bảo vệ.', '**A directory entry** holds: name, type, address, current length, maximum length, time of last access (for archiving), time of last update (for dump), owner ID, protection information.'),
      bi('**Thao tác trên thư mục**: tìm tệp, tạo tệp, xóa tệp, liệt kê nội dung thư mục, đổi tên tệp, duyệt toàn bộ hệ thống tệp.', '**Directory operations**: search for a file, create a file, delete a file, list a directory, rename a file, traverse the file system.'),
      bi('**Ba mục tiêu khi tổ chức thư mục**: hiệu quả (tìm tệp nhanh); đặt tên tiện lợi (hai người dùng được đặt trùng tên tệp, một tệp có thể có nhiều tên); nhóm tệp theo thuộc tính (ví dụ mọi tệp mã nguồn Java).', '**Three goals of directory organization**: efficiency (find a file fast); convenient naming (two users may use the same file name, one file may have several names); grouping files by property (for example all Java source files).'),
    ],
    covers: [],
  },
  {
    title: bi('Thư mục một mức, hai mức và cấu trúc cây', 'Single-level, two-level and tree directories'),
    points: [
      bi('**Thư mục một mức (Single-level)**: một thư mục cho tất cả người dùng. Dễ bị **trùng tên** và không nhóm được tệp.', '**Single-level directory**: one directory for all users. **Name conflicts** are likely and files cannot be grouped.'),
      bi('**Thư mục hai mức (Two-level)**: mỗi người dùng có thư mục riêng, nên **hai người dùng đặt trùng tên tệp được** và tìm kiếm hiệu quả. Tệp được chỉ ra bằng đường dẫn. Nhưng một người dùng vẫn **không nhóm được** các tệp của mình.', '**Two-level directory**: each user has a private directory, so **two users can use the same file name** and searching is efficient. A file is given by a path name. But a user still **cannot group** his or her own files.'),
      bi('**Thư mục cấu trúc cây (Tree-structured)**: mỗi người dùng tạo được thư mục con, nên vừa tìm kiếm hiệu quả vừa **nhóm được tệp**.', '**Tree-structured directory**: users can create subdirectories, so searching is efficient and files **can be grouped**.'),
      bi('**Thư mục hiện hành (Current/working directory)**: thư mục đang làm việc. Tệp và thư mục con mới được tạo ở đây; người dùng đổi được thư mục hiện hành.', '**Current (working) directory**: the directory being worked in. New files and subdirectories are created here; the user can change it.'),
      bi('**Đường dẫn tuyệt đối (absolute path)** bắt đầu từ thư mục gốc; **đường dẫn tương đối (relative path)** bắt đầu từ thư mục hiện hành.', 'An **absolute path** starts from the root directory; a **relative path** starts from the current directory.'),
      bi('Lệnh `rm` kèm tên tệp để xóa tệp; `mkdir` kèm tên thư mục để tạo thư mục con trong thư mục hiện hành. Ví dụ đang ở `/mail`, lệnh `mkdir count` tạo ra `/mail/count`.', 'The command `rm` with a file name deletes that file; `mkdir` with a directory name creates a subdirectory in the current directory. For example, in `/mail`, `mkdir count` creates `/mail/count`.'),
    ],
    covers: ['fs-x4'],
  },
  {
    title: bi('Thư mục đồ thị phi chu trình và đồ thị tổng quát', 'Acyclic-graph and general-graph directories'),
    points: [
      bi('**Đồ thị phi chu trình (Acyclic graph)**: các thư mục có thể **chung thư mục con và tệp**, nên một tệp có nhiều tên và nhiều đường dẫn. Thực hiện bằng link trong Unix/Linux, shortcut trong Windows.', '**Acyclic graph**: directories can **share subdirectories and files**, so one file has several names and paths. Done with links in Unix/Linux and shortcuts in Windows.'),
      bi('Cấu trúc này mềm dẻo hơn cây nhưng phức tạp hơn, nhất là **khi xóa** một tệp hoặc thư mục có nhiều tên: xóa dữ liệu quá sớm thì các tên còn lại trỏ vào chỗ không còn tệp.', 'It is more flexible than a tree but more complex, especially **when deleting** a file or directory with several names: if the data is erased too early, the remaining names point to nothing.'),
      bi('**Hai cách xử lý khi xóa**: dùng con trỏ ngược (backpointer) để biết mọi tên đang trỏ tới tệp, hoặc dùng **biến đếm số tên**: xóa một tên thì giảm 1, về 0 mới xóa thật dữ liệu.', '**Two ways to handle deletion**: use backpointers to know every name pointing to the file, or keep a **count of names**: deleting one name lowers it by 1, and the data is really erased only when it reaches 0.'),
      bi('**Đồ thị tổng quát (General graph)** cho phép **có chu trình**: thư mục con trỏ ngược lên thư mục cha. Khi đó duyệt thư mục có thể lặp vô hạn, và biến đếm có thể không về 0 dù không ai còn dùng.', 'A **general graph** may **contain cycles**: a subdirectory points back to an ancestor. Traversal may then loop forever, and the count may never reach 0 even when nobody uses the file.'),
      bi('**Ba cách xử lý chu trình**: chỉ cho link tới **tệp**, không cho link tới thư mục; chạy **thuật toán phát hiện chu trình** mỗi khi tạo link mới; **thu gom rác (garbage collection)** để dọn dẹp hệ thống tệp.', '**Three ways to deal with cycles**: allow links only to **files**, not to directories; run a **cycle detection algorithm** whenever a link is added; use **garbage collection** to clean up the file system.'),
      bi('Không cần cấm tạo thư mục con: thư mục con tự nó không gây chu trình, và cấm thì mất luôn cấu trúc cây.', 'There is no need to forbid subdirectories: they do not create cycles by themselves, and forbidding them would destroy the tree structure.'),
    ],
    table: {
      headers: [bi('Cấu trúc', 'Structure'), bi('Hai người dùng trùng tên tệp', 'Same file name for two users'), bi('Nhóm tệp', 'Grouping'), bi('Một tệp nhiều tên', 'Several names per file'), bi('Có chu trình', 'Cycles')],
      rows: [
        [bi('Một mức', 'Single-level'), bi('Không', 'No'), bi('Không', 'No'), bi('Không', 'No'), bi('Không', 'No')],
        [bi('Hai mức', 'Two-level'), bi('Được', 'Yes'), bi('Không', 'No'), bi('Không', 'No'), bi('Không', 'No')],
        [bi('Cây', 'Tree'), bi('Được', 'Yes'), bi('Được', 'Yes'), bi('Không', 'No'), bi('Không', 'No')],
        [bi('Đồ thị phi chu trình', 'Acyclic graph'), bi('Được', 'Yes'), bi('Được', 'Yes'), bi('Được', 'Yes'), bi('Không', 'No')],
        [bi('Đồ thị tổng quát', 'General graph'), bi('Được', 'Yes'), bi('Được', 'Yes'), bi('Được', 'Yes'), bi('Có thể có', 'Possible')],
      ],
    },
    covers: ['fs-x5', 'fs-x6', 'fs-08', 'unv-73'],
  },
  {
    title: bi('Kết nối (mount) hệ thống tệp', 'Mounting a file system'),
    points: [
      bi('Một hệ thống tệp phải được **mount** trước khi truy cập được, giống như tệp phải được mở trước khi dùng.', 'A file system must be **mounted** before it can be accessed, just as a file must be opened before use.'),
      bi('**Điểm kết nối (Mount point)** là thư mục nơi hệ thống tệp được gắn vào. Sau khi mount, nội dung của nó hiện ra bên dưới thư mục đó.', 'The **mount point** is the directory where the file system is attached. After mounting, its content appears under that directory.'),
      bi('Ví dụ gắn một phân vùng chứa sue và jane vào `/users`: truy cập được `/users/sue`, còn nội dung cũ của `/users` bị che cho đến khi unmount.', 'Example, a partition holding sue and jane is mounted on `/users`: `/users/sue` becomes reachable, while the old content of `/users` is hidden until unmount.'),
      bi('Mount **không** định dạng lại, sao lưu hay mã hóa dữ liệu; dữ liệu có sẵn không đổi.', 'Mounting does **not** format, back up or encrypt anything; the existing data is unchanged.'),
    ],
    covers: ['fs-x7'],
  },
  {
    title: bi('Dùng chung tệp và hệ thống tệp từ xa', 'File sharing and remote file systems'),
    points: [
      bi('Hệ đa người dùng cần **dùng chung tệp**, và việc này phải đi kèm một phương pháp bảo vệ.', 'Multi-user systems need **file sharing**, and it must come with a protection scheme.'),
      bi('**User ID** định danh người dùng để xác định quyền của người đó; **Group ID** định danh nhóm để xác định quyền chung của nhóm.', 'The **user ID** identifies a user and determines the rights of that user; the **group ID** identifies a group and determines the rights of the group.'),
      bi('**Ba cách truy cập tệp qua mạng**: thủ công (FTP), tự động (hệ thống tệp phân tán, distributed file system), bán tự động (World Wide Web).', '**Three ways to access files over a network**: manual (FTP), automatic (distributed file system), semi-automatic (World Wide Web).'),
      bi('**Mô hình khách-chủ (Client-server)**: máy khách mount hệ thống tệp của máy chủ ở xa; một máy chủ phục vụ được nhiều máy khách. Việc định danh máy khách và người dùng có thể đơn giản nhưng không an toàn, hoặc rất phức tạp.', '**Client-server model**: a client mounts the file system of a remote server; one server can serve many clients. Identifying clients and their users can be simple but insecure, or very complex.'),
      bi('**NFS (Network File System)** là giao thức dùng chung tệp chuẩn trên **UNIX**; **CIFS** là chuẩn trên **Windows**. Các lời gọi hệ thống về tệp được chuyển thành lời gọi từ xa (remote call).', '**NFS (Network File System)** is the standard file-sharing protocol on **UNIX**; **CIFS** is the standard on **Windows**. Ordinary file system calls are turned into remote calls.'),
      bi('**Dịch vụ đặt tên phân tán** như LDAP, DNS, NIS cho cách truy cập thống nhất tới các thông tin cần cho tính toán từ xa.', '**Distributed naming services** such as LDAP, DNS and NIS give unified access to the information needed for remote computing.'),
      bi('**Lỗi từ xa** có thêm nguyên nhân mới: lỗi mạng, lỗi máy chủ. Muốn khôi phục thì phải có thông tin trạng thái của mỗi yêu cầu.', '**Remote failures** have extra causes: network failure, server failure. Recovery needs state information about each request.'),
      bi('**NFS dễ khôi phục** vì mỗi yêu cầu mang đủ thông tin trạng thái; máy chủ không phải nhớ gì về máy khách, sau lỗi chỉ cần gửi lại yêu cầu. Đổi lại, cách này **kém an toàn hơn**.', '**NFS recovers easily** because every request carries all its state information; the server need not remember anything about the client, and after a failure the request is simply sent again. In return, this is **less secure**.'),
    ],
    covers: ['fs-x8'],
  },
  {
    title: bi('Ngữ nghĩa nhất quán (Consistency semantics)', 'Consistency semantics'),
    points: [
      bi('**Ngữ nghĩa nhất quán** quy định nhiều người dùng truy cập đồng thời một tệp dùng chung thì ai thấy thay đổi, và thấy khi nào.', '**Consistency semantics** specify, when several users access a shared file at the same time, who sees changes and when.'),
      bi('**UFS (Unix File System)**: write có tác dụng **ngay lập tức**, người đang mở tệp để đọc thấy ngay kết quả. Nhiều người dùng được đọc và ghi đồng thời.', '**UFS (Unix File System)**: a write takes effect **immediately** and is visible at once to others who have the file open. Several users may read and write at the same time.'),
      bi('**AFS (Andrew File System)**: **ngữ nghĩa theo phiên (session semantics)**, write chỉ có tác dụng với người khác **sau khi tệp được close**, và chỉ các phiên mở tệp sau đó mới thấy; ai đang mở sẵn thì vẫn thấy bản cũ. AFS dành cho hệ thống tệp truy cập từ xa và có ngữ nghĩa phức tạp hơn.', '**AFS (Andrew File System)**: **session semantics**, a write takes effect for others only **after the file is closed**, and only sessions opened later see it; whoever already has the file open still sees the old version. AFS is meant for remote file systems and has more complex semantics.'),
      bi('Cả hai đều cho phép nhiều tiến trình đọc cùng tệp và đều cho phép ghi; khác nhau chỉ ở **thời điểm thấy thay đổi**.', 'Both allow several processes to read the same file and both allow writing; they differ only in **when changes become visible**.'),
    ],
    covers: ['fs-02'],
  },
  {
    title: bi('Bảo vệ tệp và quyền rwx', 'File protection and rwx rights'),
    points: [
      bi('**Chủ tệp (Owner)**, tức người tạo tệp, quy định những thao tác nào được phép và **ai** được làm.', 'The **owner**, who created the file, decides which operations are allowed and **who** may do them.'),
      bi('**Sáu loại thao tác** cần kiểm soát: Read (đọc), Write (ghi), Execute (thực thi), Append (ghi nối vào cuối), Delete (xóa), List (liệt kê).', '**Six kinds of operation** to control: Read, Write, Execute, Append (write at the end), Delete, List.'),
      bi('Unix/Linux dùng **3 quyền** read, write, execute cho **3 lớp người dùng** theo thứ tự: owner (chủ tệp), group (nhóm), public (mọi người còn lại).', 'Unix/Linux uses **3 rights**, read, write and execute, for **3 classes of user** in this order: owner, group, public (everyone else).'),
      bi('Mỗi lớp là một nhóm 3 bit RWX, viết gọn thành một chữ số: **r = 4, w = 2, x = 1**. Vì vậy 7 là đủ ba quyền, 6 là đọc và ghi, 1 là chỉ thực thi.', 'Each class is a group of 3 bits RWX, written as one digit: **r = 4, w = 2, x = 1**. So 7 means all three rights, 6 means read and write, 1 means execute only.'),
    ],
    covers: ['unv-31'],
  },
  {
    title: bi('Tổ chức phân tầng và khối điều khiển tệp (FCB)', 'Layered organization and the file control block (FCB)'),
    points: [
      bi('Hệ thống tệp được **tổ chức phân tầng**, từ trên xuống: chương trình ứng dụng → hệ thống tệp logic → module tổ chức tệp → hệ thống tệp cơ sở → điều khiển vào/ra → thiết bị. Mỗi tầng dùng dịch vụ của tầng ngay dưới.', 'The file system is **layered**, from top to bottom: application programs → logical file system → file-organization module → basic file system → I/O control → devices. Each layer uses the services of the layer below.'),
      bi('**FCB (File Control Block)** là cấu trúc chứa **thông tin về tệp**: quyền truy cập, các mốc thời gian (tạo, truy cập, ghi), chủ tệp, nhóm và ACL (danh sách điều khiển truy cập), cỡ tệp, các khối dữ liệu của tệp (file data blocks) hoặc con trỏ tới chúng. **Chỉ số FAT (FAT index) không thuộc FCB**.', 'The **FCB (File Control Block)** is the structure holding **information about a file**: permissions, dates (create, access, write), owner, group and ACL (access control list), size, the file data blocks or pointers to them. A **FAT index is not part of the FCB**.'),
      bi('FCB **không chứa nội dung** của tệp, chỉ chỉ ra nội dung nằm ở khối nào; nó không phải danh sách khối rỗi của phân vùng và không phải mã khởi động. Trong UNIX, FCB chính là **inode**.', 'The FCB does **not hold the content** of the file, it only shows which blocks hold it; it is not the list of free blocks of the partition and is not boot code. In UNIX the FCB is the **inode**.'),
    ],
    table: {
      headers: [bi('Tầng', 'Layer'), bi('Nhiệm vụ', 'Task')],
      rows: [
        [bi('Hệ thống tệp logic (logical file system)', 'Logical file system'), bi('Quản lý thông tin về tệp: thư mục, FCB, bảo vệ', 'Manages information about files: directories, FCB, protection')],
        [bi('Module tổ chức tệp (file-organization module)', 'File-organization module'), bi('Đổi khối logic của tệp sang khối vật lý trên đĩa', 'Maps logical blocks of a file to physical disk blocks')],
        [bi('Hệ thống tệp cơ sở (basic file system)', 'Basic file system'), bi('Ra lệnh đọc/ghi các khối vật lý', 'Issues commands to read and write physical blocks')],
        [bi('Điều khiển vào/ra (I/O control)', 'I/O control'), bi('Trình điều khiển thiết bị và xử lý ngắt', 'Device drivers and interrupt handlers')],
      ],
    },
    covers: ['fs-x9', 'unv-24', 'unv-66', 'unv-70'],
  },
  {
    title: bi('Cấu trúc trong bộ nhớ khi mở, đọc tệp; hệ thống tệp ảo VFS', 'In-memory structures for open and read; the virtual file system VFS'),
    points: [
      bi('**Khi mở tệp** `open(tên tệp)`: hệ điều hành tìm tên trong cấu trúc thư mục (được đọc từ đĩa vào bộ nhớ của nhân), rồi từ đó lấy FCB của tệp trên đĩa.', '**On open** `open(file name)`: the operating system searches the directory structure (read from disk into kernel memory) and from there gets the FCB of the file on disk.'),
      bi('**Khi đọc tệp** `read(chỉ số)`: chỉ số trỏ vào **bảng mở tệp của tiến trình** (per-process); mục này trỏ sang **bảng mở tệp toàn hệ thống** (system-wide), nơi có FCB; từ đó tìm ra các khối dữ liệu trên đĩa.', '**On read** `read(index)`: the index points into the **per-process open-file table**; that entry points to the **system-wide open-file table**, which has the FCB; from there the data blocks on disk are found.'),
      bi('**VFS (Virtual File System)** là lớp giao diện **hướng đối tượng** nằm giữa giao diện hệ thống tệp và các hệ thống tệp cụ thể.', '**VFS (Virtual File System)** is an **object-oriented** interface layer between the file-system interface and the concrete file systems.'),
      bi('VFS cho phép **cùng một bộ hàm hệ thống (API) dùng cho nhiều loại hệ thống tệp**, kể cả hệ thống tệp trên đĩa và hệ thống tệp từ xa qua mạng. API làm việc với giao diện VFS, không làm việc với một hệ thống tệp cụ thể.', 'VFS lets **the same set of system calls (API) work with many types of file system**, both on local disks and remote over the network. The API talks to the VFS interface, not to a particular file system.'),
      bi('Chữ "ảo" ở đây chỉ là lớp trung gian: VFS không thay đĩa bằng RAM, không mã hóa tệp và không gộp các phân vùng.', 'The word "virtual" only means an intermediate layer: VFS does not replace the disk with RAM, encrypt files or merge partitions.'),
    ],
    covers: ['fs-07', 'unv-22', 'unv-25'],
  },
  {
    title: bi('Cài đặt thư mục: danh sách tuyến tính và bảng băm', 'Implementing directories: linear list and hash table'),
    points: [
      bi('**Bảng băm** được thêm vào danh sách tuyến tính: tên tệp được băm ra vị trí, nên không phải duyệt cả danh sách.', 'The **hash table** is added on top of the linear list: the file name is hashed to a position, so the whole list need not be scanned.'),
      bi('**Đụng độ (Collision)** là khi hai tên tệp được băm vào cùng một vị trí; phải có cách xử lý.', 'A **collision** is when two file names hash to the same position; it must be handled.'),
    ],
    table: {
      headers: [bi('Cách cài đặt', 'Implementation'), bi('Ưu điểm', 'Advantage'), bi('Nhược điểm', 'Drawback')],
      rows: [
        [bi('Danh sách tuyến tính (tên tệp, con trỏ tới dữ liệu)', 'Linear list (file name, pointer to the data)'), bi('Lập trình đơn giản', 'Simple to program'), bi('Tìm chậm, phải duyệt lần lượt', 'Slow search, scans one by one')],
        [bi('Bảng băm', 'Hash table'), bi('Tìm tệp nhanh', 'Fast search'), bi('Có đụng độ; bảng có cỡ cố định', 'Collisions; fixed table size')],
      ],
    },
    covers: ['fs-x10', 'unv-26', 'unv-71'],
  },
  {
    title: bi('Cấp phát liên tục và extent', 'Contiguous allocation and extents'),
    points: [
      bi('**Phương pháp cấp phát** quy định cách cấp các khối đĩa cho tệp. Có ba phương pháp: liên tục, liên kết, chỉ số.', 'An **allocation method** defines how disk blocks are given to files. There are three: contiguous, linked, indexed.'),
      bi('**Cấp phát liên tục (Contiguous allocation)**: mỗi tệp chiếm một dãy khối liền nhau. Chỉ cần nhớ **khối đầu tiên và độ dài** là đọc được cả tệp.', '**Contiguous allocation**: each file occupies a run of adjacent blocks. Only the **first block and the length** are needed to read the whole file.'),
      bi('**Ưu điểm**: đơn giản, và truy cập ngẫu nhiên nhanh vì khối thứ k nằm ngay ở vị trí đầu + k, không phải đọc các khối trước.', '**Advantages**: simple, with fast random access because block k is simply at start + k, with no need to read earlier blocks.'),
      bi('**Nhược điểm**: lãng phí không gian do **phân mảnh ngoài** khi tạo và xóa tệp nhiều lần; và **tệp khó tăng cỡ**, vì các khối liền sau có thể đã thuộc tệp khác.', '**Drawbacks**: wasted space from **external fragmentation** as files are created and deleted; and **files are hard to grow**, because the next blocks may already belong to another file.'),
      bi('**Extent** là một dãy khối đĩa **liên tục** được cấp cho tệp. Mỗi tệp có thể có **nhiều extent**, nên tệp lớn thêm được mà không cần một dãy liền duy nhất.', 'An **extent** is a **contiguous** run of disk blocks given to a file. A file can have **several extents**, so it can grow without needing one single run.'),
      bi('Hệ thống tệp dựa trên extent là cấp phát liên tục có sửa đổi. Ví dụ **Veritas**: hệ thống tệp thương mại đầu tiên có nhật ký (journaling, ghi thay đổi vào nhật ký để khôi phục sau sự cố), dùng trên HP-UX với tên JFS.', 'Extent-based file systems use a modified form of contiguous allocation. Example **Veritas**: the first commercial file system with journaling (changes are written to a log so that they can be recovered after a crash), used on HP-UX under the name JFS.'),
    ],
    covers: ['fs-05', 'fs-x13', 'unv-67', 'unv-69'],
  },
  {
    title: bi('Cấp phát liên kết và bảng FAT', 'Linked allocation and the FAT'),
    points: [
      bi('**Cấp phát liên kết (Linked allocation)**: mỗi tệp là một **danh sách liên kết** các khối đĩa. Mỗi khối chứa con trỏ tới khối kế tiếp, và các khối **có thể nằm rải rác** trên đĩa.', '**Linked allocation**: each file is a **linked list** of disk blocks. Each block holds a pointer to the next one, and the blocks **may be scattered** over the disk.'),
      bi('**Ưu điểm**: chỉ cần địa chỉ khối đầu tiên; dùng không gian đĩa hiệu quả vì không có phân mảnh ngoài; tệp lớn thêm dễ dàng, không cần biết trước cỡ.', '**Advantages**: only the address of the first block is needed; disk space is used well because there is no external fragmentation; files grow easily and their size need not be known in advance.'),
      bi('**Nhược điểm**: **truy cập ngẫu nhiên chậm**, vì muốn đến khối n phải đọc lần lượt n − 1 khối trước để lấy con trỏ. Mỗi khối còn mất một ít chỗ cho con trỏ.', '**Drawbacks**: **random access is slow**, because reaching block n means reading the n − 1 blocks before it to follow the pointers. Each block also loses some space to its pointer.'),
      bi('**FAT (File Allocation Table)** là biến thể của cấp phát liên kết, dùng trong MS-DOS và OS/2: gom con trỏ của **mọi khối trên phân vùng** vào một bảng riêng ở đầu phân vùng.', '**FAT (File Allocation Table)** is a variant of linked allocation used in MS-DOS and OS/2: the pointers of **all blocks of the partition** are gathered in one separate table at the start of the partition.'),
      bi('**Cách lần theo FAT**: mục thư mục cho khối đầu tiên; phần tử FAT của một khối cho biết khối kế tiếp; khối cuối có dấu kết thúc tệp (end-of-file).', '**Following the FAT**: the directory entry gives the first block; the FAT entry of a block gives the next block; the last block is marked end-of-file.'),
      bi('FAT giúp truy cập ngẫu nhiên **nhanh hơn** cấp phát liên kết thuần túy, vì bảng FAT giữ được trong RAM (cache), không phải đọc từng khối dữ liệu để lấy con trỏ.', 'FAT makes random access **faster** than pure linked allocation, because the table can be cached in RAM and data blocks need not be read just to get pointers.'),
    ],
    covers: ['fs-x11', 'fs-06', 'unv-21', 'unv-45'],
  },
  {
    title: bi('Cấp phát chỉ số và sơ đồ kết hợp của UNIX', 'Indexed allocation and the UNIX combined scheme'),
    points: [
      bi('**Cấp phát chỉ số (Indexed allocation)**: gom mọi con trỏ của **một tệp** vào một khối gọi là **khối chỉ số (index block)**. Mục thư mục trỏ tới khối chỉ số; phần tử thứ i trong đó trỏ tới khối dữ liệu thứ i.', '**Indexed allocation**: all pointers of **one file** are put into a block called the **index block**. The directory entry points to the index block; its i-th entry points to the i-th data block.'),
      bi('**Ưu điểm**: truy cập ngẫu nhiên được, không có phân mảnh ngoài, tệp lớn thêm được mà không cần biết trước cỡ.', '**Advantages**: random access, no external fragmentation, files can grow without a size known in advance.'),
      bi('**Nhược điểm**: mỗi tệp tốn **ít nhất một khối chỉ số**, kể cả tệp rất nhỏ chỉ có một khối dữ liệu.', '**Drawback**: each file costs **at least one index block**, even a very small file with a single data block.'),
      bi('**Phân biệt với FAT**: khối chỉ số là của **riêng từng tệp**; FAT là **một bảng chung** cho cả phân vùng. Bitmap thì chỉ cho biết khối nào còn rỗi, không chứa con trỏ của tệp.', '**Different from FAT**: an index block belongs to **one file**; the FAT is **one shared table** for the whole partition. A bitmap only shows which blocks are free and holds no file pointers.'),
      bi('**Tệp lớn** cần nhiều con trỏ hơn một khối chỉ số chứa được, nên dùng chỉ số hai cấp: bảng chỉ số ngoài (outer index) trỏ tới các bảng chỉ số, các bảng này trỏ tới khối dữ liệu.', '**A large file** needs more pointers than one index block can hold, so a two-level index is used: an outer index points to index tables, which point to the data blocks.'),
      bi('**Sơ đồ kết hợp của UNIX (Combined scheme)**: inode chứa quyền (mode), chủ sở hữu, các mốc thời gian, cỡ, biến đếm và các con trỏ khối.', '**UNIX combined scheme**: the inode holds the mode (rights), the owners, the timestamps, the size, a count and the block pointers.'),
      bi('**Con trỏ trực tiếp (direct)** trỏ thẳng tới khối dữ liệu; **gián tiếp đơn, đôi, ba (single, double, triple indirect)** đi qua một, hai, ba cấp khối chỉ số. Nhờ đó tệp nhỏ truy cập nhanh mà tệp rất lớn vẫn lưu được.', '**Direct** pointers point straight to data blocks; **single, double and triple indirect** pointers go through one, two or three levels of index blocks. Small files are thus fast to access while very large files are still possible.'),
    ],
    covers: ['fs-x12', 'fs-06', 'fs-x11', 'unv-23', 'unv-68'],
  },
  {
    title: bi('So sánh các phương pháp cấp phát khối đĩa', 'Comparing the disk block allocation methods'),
    points: [],
    table: {
      headers: [bi('Tiêu chí', 'Criterion'), bi('Liên tục', 'Contiguous'), bi('Liên kết', 'Linked'), 'FAT', bi('Chỉ số', 'Indexed')],
      rows: [
        [bi('Thông tin cần', 'Information needed'), bi('Khối đầu và độ dài', 'First block and length'), bi('Khối đầu', 'First block'), bi('Khối đầu và bảng FAT', 'First block and the FAT'), bi('Địa chỉ khối chỉ số', 'Address of the index block')],
        [bi('Truy cập ngẫu nhiên', 'Random access'), bi('Nhanh nhất', 'Fastest'), bi('Chậm', 'Slow'), bi('Nhanh hơn liên kết nếu FAT ở trong RAM', 'Faster than linked if the FAT is in RAM'), bi('Nhanh, qua khối chỉ số', 'Fast, through the index block')],
        [bi('Phân mảnh ngoài', 'External fragmentation'), bi('Có', 'Yes'), bi('Không', 'No'), bi('Không', 'No'), bi('Không', 'No')],
        [bi('Tệp tăng cỡ', 'File growth'), bi('Khó', 'Hard'), bi('Dễ', 'Easy'), bi('Dễ', 'Easy'), bi('Dễ', 'Easy')],
        [bi('Nơi giữ con trỏ', 'Where pointers are kept'), bi('Không cần', 'Not needed'), bi('Trong từng khối', 'In each block'), bi('Bảng chung ở đầu phân vùng', 'Shared table at the start of the partition'), bi('Khối chỉ số của từng tệp', 'Index block of each file')],
      ],
    },
    covers: ['fs-05', 'fs-06', 'fs-x11', 'fs-x12'],
  },
];
