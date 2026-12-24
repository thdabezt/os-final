import { bi } from '../../solvers.js';

export default [
  {
    title: bi('Luồng là gì và vì sao cần đa luồng', 'What a thread is and why multithreading'),
    points: [
      bi('**Luồng (thread)** là đơn vị cơ bản sử dụng CPU, nằm bên trong một tiến trình. Tiến trình truyền thống chỉ có một luồng; tiến trình **đa luồng (multithreaded)** có nhiều luồng nên làm được nhiều việc cùng lúc.', 'A **thread** is the basic unit of CPU use and lives inside a process. A traditional process has one thread; a **multithreaded** process has several, so it can do several things at once.'),
      bi('Hầu hết ứng dụng hiện đại đều đa luồng: mỗi tác vụ trong ứng dụng do một luồng riêng làm, ví dụ cập nhật hiển thị, lấy dữ liệu, kiểm tra chính tả, phản hồi yêu cầu mạng.', 'Most modern applications are multithreaded: each task inside the application is done by its own thread, for example updating the display, fetching data, spell checking, answering a network request.'),
      bi('**Tạo tiến trình là nặng, tạo luồng là nhẹ**: tiến trình mới cần không gian địa chỉ và tài nguyên riêng, còn luồng mới dùng luôn của tiến trình chứa nó.', '**Creating a process is heavyweight, creating a thread is lightweight**: a new process needs its own address space and resources, while a new thread uses those of the process it belongs to.'),
      bi('Đa luồng có thể làm mã nguồn đơn giản hơn và tăng hiệu quả. Nhân hệ điều hành nói chung cũng là đa luồng.', 'Multithreading can simplify code and increase efficiency. Operating system kernels are generally multithreaded too.'),
    ],
    covers: ['th-q6-1'],
  },
  {
    title: bi('Phần dùng chung và phần riêng của luồng', 'What threads share and what they own'),
    points: [
      bi('**Dùng chung** trong cùng tiến trình: mã lệnh (code), dữ liệu toàn cục (data), heap và tài nguyên hệ điều hành như các tệp đang mở.', '**Shared** within a process: code, global data, the heap and operating system resources such as open files.'),
      bi('**Riêng cho từng luồng**: Thread ID, bộ đếm chương trình (Program Counter, PC), tập thanh ghi (registers) và ngăn xếp (stack).', '**Private to each thread**: thread ID, program counter (PC), register set and stack.'),
      bi('Lý do: mỗi luồng chạy tới một chỗ khác nhau trong chương trình nên cần PC và thanh ghi riêng, và có chuỗi lời gọi hàm cùng biến cục bộ riêng nên cần stack riêng.', 'The reason: each thread is at a different place in the program, so it needs its own PC and registers, and it has its own chain of function calls and local variables, so it needs its own stack.'),
      bi('Dùng chung dữ liệu cũng có mặt trái: các luồng của cùng một tiến trình **vẫn có thể xung đột** khi cùng sửa một dữ liệu, nên cần đồng bộ hóa.', 'Sharing data has a downside: threads of the same process **can still conflict** when they change the same data, so they need synchronization.'),
    ],
    table: {
      headers: [bi('Thành phần', 'Component'), bi('Dùng chung hay riêng?', 'Shared or private?')],
      rows: [
        ['Code', bi('Chung', 'Shared')],
        ['Data', bi('Chung', 'Shared')],
        ['Heap', bi('Chung', 'Shared')],
        [bi('Tệp đang mở', 'Open files'), bi('Chung', 'Shared')],
        ['Thread ID', bi('Riêng', 'Private')],
        ['Program Counter (PC)', bi('Riêng', 'Private')],
        [bi('Thanh ghi', 'Registers'), bi('Riêng', 'Private')],
        ['Stack', bi('Riêng', 'Private')],
      ],
    },
    covers: ['th-08', 'th-q6-1'],
  },
  {
    title: bi('Kiến trúc máy chủ đa luồng', 'Multithreaded server architecture'),
    points: [
      bi('**Ba bước**: (1) client gửi yêu cầu tới server; (2) server tạo một luồng mới để phục vụ yêu cầu đó; (3) server quay lại lắng nghe yêu cầu khác ngay.', '**Three steps**: (1) the client sends a request to the server; (2) the server creates a new thread to serve that request; (3) the server goes straight back to listening for more requests.'),
      bi('Lợi ích: nhiều client được phục vụ cùng lúc, và một yêu cầu chậm không chặn các yêu cầu khác. Tạo luồng cho mỗi yêu cầu cũng rẻ hơn nhiều so với tạo tiến trình.', 'The benefit: many clients are served at once and a slow request does not block the others. A thread per request is also much cheaper than a process per request.'),
    ],
    covers: [],
  },
  {
    title: bi('Bốn ưu điểm của đa luồng', 'Four benefits of multithreading'),
    points: [
      bi('**Tính đáp ứng (Responsiveness)**: một phần của tiến trình bị chặn thì các luồng khác vẫn chạy tiếp. Đặc biệt quan trọng với giao diện người dùng.', '**Responsiveness**: if part of the process is blocked, the other threads keep running. Especially important for user interfaces.'),
      bi('**Chia sẻ tài nguyên (Resource sharing)**: các luồng mặc nhiên dùng chung bộ nhớ và tài nguyên của tiến trình, dễ hơn so với tiến trình, vốn phải dùng bộ nhớ chia sẻ (shared memory) hoặc truyền thông điệp (message passing).', '**Resource sharing**: threads share the memory and resources of their process by default, which is easier than for processes, which need shared memory or message passing.'),
      bi('**Tính kinh tế (Economy)**: tạo luồng rẻ hơn tạo tiến trình, và chuyển đổi giữa các luồng rẻ hơn chuyển ngữ cảnh giữa các tiến trình.', '**Economy**: creating a thread is cheaper than creating a process, and switching between threads is cheaper than a context switch between processes.'),
      bi('**Khả năng mở rộng (Scalability)**: một tiến trình đa luồng có thể chạy trên nhiều lõi cùng lúc; tiến trình đơn luồng chỉ dùng được một lõi dù máy có bao nhiêu lõi.', '**Scalability**: a multithreaded process can run on several cores at once; a single-threaded one uses only one core however many there are.'),
      bi('**Phân biệt khi so với tạo tiến trình mới**: khác biệt nằm ở **chi phí tạo thấp hơn**. "Chạy được trên hệ đa lõi" không phải điểm riêng của luồng, vì nhiều tiến trình cũng chạy được trên nhiều lõi.', '**When comparing with creating a new process**: the difference is the **lower creation cost**. "Can run on a multicore system" is not unique to threads, since several processes can also run on several cores.'),
    ],
    covers: ['th-09', 'th-q6-1'],
  },
  {
    title: bi('Thách thức khi lập trình đa nhân', 'Challenges of multicore programming'),
    points: [
      bi('Hệ thống **đa lõi (multicore)** hoặc đa bộ xử lý (multiprocessor) đặt ra **năm thách thức** cho lập trình viên.', '**Multicore** and multiprocessor systems pose **five challenges** for the programmer.'),
      bi('**Phân chia công việc (dividing activities)**: tìm ra những phần có thể tách thành tác vụ riêng để chạy song song.', '**Dividing activities**: finding the parts that can be split into separate tasks to run in parallel.'),
      bi('**Cân bằng tải (balance)**: các tác vụ nên có khối lượng tương đương, nếu không có lõi quá tải còn lõi khác ngồi chờ.', '**Balance**: tasks should carry similar amounts of work, otherwise some cores are overloaded while others sit idle.'),
      bi('**Phân tách dữ liệu (data splitting)**: chia dữ liệu mà các tác vụ dùng cho các lõi khác nhau.', '**Data splitting**: dividing the data used by the tasks among the cores.'),
      bi('**Phụ thuộc dữ liệu (data dependency)**: tác vụ này cần kết quả của tác vụ kia thì phải đồng bộ thứ tự thực hiện.', '**Data dependency**: if one task needs the result of another, their execution must be synchronized.'),
      bi('**Kiểm thử và gỡ lỗi (testing and debugging)**: khó hơn chương trình đơn luồng vì có rất nhiều thứ tự thực hiện khác nhau.', '**Testing and debugging**: harder than for a single-threaded program because many different execution orders are possible.'),
      bi('Đổi địa chỉ logic sang vật lý và chọn trang để thay **không** thuộc danh sách này: đó là việc của phần cứng và hệ điều hành trong quản lý bộ nhớ.', 'Translating logical to physical addresses and choosing a page to replace are **not** on this list: the hardware and the operating system do that in memory management.'),
    ],
    covers: ['th-x8'],
  },
  {
    title: bi('Đồng thời và song song', 'Concurrency and parallelism'),
    points: [
      bi('**Đồng thời (Concurrency, còn gọi là tương tranh)**: nhiều tác vụ **cùng đạt được tiến triển** trong một khoảng thời gian, không nhất thiết chạy đúng cùng một lúc.', '**Concurrency**: several tasks **all make progress** over a period of time, not necessarily at the very same instant.'),
      bi('**Song song (Parallelism)**: nhiều tác vụ **thực sự được thực hiện cùng một lúc**, nên cần nhiều lõi hoặc nhiều bộ xử lý.', '**Parallelism**: several tasks are **really executed at the same moment**, so several cores or processors are needed.'),
      bi('**Một lõi vẫn có concurrency**: bộ lập lịch cho các luồng chạy xen kẽ T1, T2, T3, T4 rồi lại T1. Tại mỗi thời điểm chỉ có một luồng chạy, nên có đồng thời mà không có song song.', '**A single core can still have concurrency**: the scheduler interleaves the threads T1, T2, T3, T4 and then T1 again. Only one runs at any moment, so there is concurrency without parallelism.'),
      bi('**Trên hai lõi**: lõi 1 chạy xen kẽ T1 và T3, lõi 2 chạy xen kẽ T2 và T4. Hai luồng ở hai lõi chạy song song, còn hai luồng trên cùng một lõi chỉ đồng thời.', '**On two cores**: core 1 interleaves T1 and T3 while core 2 interleaves T2 and T4. The threads on different cores run in parallel; the two on the same core are only concurrent.'),
      bi('Cả hai khái niệm áp dụng cho cả tiến trình lẫn luồng.', 'Both ideas apply to processes as well as threads.'),
    ],
    covers: ['th-q6-2'],
  },
  {
    title: bi('Song song dữ liệu và song song tác vụ', 'Data parallelism and task parallelism'),
    points: [
      bi('**Song song dữ liệu (Data parallelism)**: chia cùng một tập dữ liệu thành các phần, mỗi lõi làm **cùng một phép toán** trên phần của mình. Ví dụ: tính tổng một mảng lớn, mỗi lõi cộng một đoạn của mảng.', '**Data parallelism**: one data set is split into parts and each core performs the **same operation** on its part. Example: summing a large array, with each core adding up one segment.'),
      bi('**Song song tác vụ (Task parallelism)**: chia các luồng (công việc) cho các lõi, mỗi luồng làm **một phép toán khác nhau**, có thể trên cùng một dữ liệu. Ví dụ: một luồng tính trung bình, luồng kia tìm giá trị lớn nhất của cùng một mảng.', '**Task parallelism**: threads (work) are spread over the cores and each performs a **different operation**, possibly on the same data. Example: one thread computes the average and another finds the maximum of the same array.'),
      bi('**Cách phân biệt**: chia **dữ liệu** thì là song song dữ liệu, chia **việc** thì là song song tác vụ. Một chương trình có thể kết hợp cả hai.', '**How to tell them apart**: splitting the **data** is data parallelism, splitting the **work** is task parallelism. A program can combine both.'),
      bi('Nhiều luồng thay phiên nhau trên một lõi là concurrency, và một luồng làm lần lượt mọi phép toán là xử lý tuần tự; cả hai đều không phải song song.', 'Several threads taking turns on one core is concurrency, and one thread doing all operations in order is sequential processing; neither is parallelism.'),
    ],
    covers: ['th-q6-3', 'th-x1'],
  },
  {
    title: bi('Định luật Amdahl', 'Amdahl\'s law'),
    points: [
      bi('**Định luật Amdahl** cho biết mức tăng hiệu năng (speedup) tối đa khi thêm lõi cho một ứng dụng có cả phần tuần tự (serial) và phần song song (parallel). Nó không nói về số luồng tối đa, số tiến trình hay thời gian chuyển luồng.', '**Amdahl\'s law** gives the maximum performance gain (speedup) from adding cores to an application that has both a serial and a parallel part. It says nothing about the maximum number of threads, the number of processes or thread switching time.'),
      bi('**Công thức**: `Speedup ≤ 1 / (S + (1 − S) / N)`. **S** là tỉ lệ phần **tuần tự**, **1 − S** là tỉ lệ phần song song hóa được, **N** là số lõi xử lý.', '**Formula**: `Speedup ≤ 1 / (S + (1 − S) / N)`. **S** is the fraction that is **serial**, **1 − S** is the fraction that can run in parallel, and **N** is the number of processing cores.'),
      bi('**Ý nghĩa mẫu số**: phần tuần tự S luôn mất nguyên thời gian dù có bao nhiêu lõi, chỉ phần song song được chia cho N.', '**What the denominator means**: the serial part S always takes its full time whatever the number of cores; only the parallel part is divided by N.'),
      bi('**Giới hạn**: khi N tiến tới vô hạn, speedup tiến tới **1/S**. Ví dụ S = 25% thì dù thêm bao nhiêu lõi cũng không nhanh hơn quá 4 lần.', '**The bound**: as N goes to infinity, the speedup approaches **1/S**. For example, with S = 25% no number of cores can make the program more than 4 times faster.'),
      bi('**Hệ quả**: phần tuần tự nhỏ cũng ảnh hưởng rất lớn. S càng lớn, đường speedup càng sớm đi ngang; chỉ khi S = 0 mới đạt mức lý tưởng là nhanh gấp N lần.', '**Consequence**: even a small serial part has a very large effect. The larger S is, the sooner the speedup curve flattens; only S = 0 gives the ideal N-fold speedup.'),
      bi('**Hạn chế**: định luật chỉ xét S và N, coi các lõi như nhau và bỏ qua chi phí tạo luồng, đồng bộ hay tranh chấp bộ nhớ. Trên hệ đa lõi hiện đại, các luồng logic (SMT, Hyper-Threading) còn dùng chung một lõi vật lý, nên mức tăng thực tế thường thấp hơn giá trị tính được.', '**Limits**: the law considers only S and N, treats all cores as equal and ignores the cost of thread creation, synchronization and memory contention. On modern multicore systems, logical threads (SMT, Hyper-Threading) also share one physical core, so the real gain is usually below the computed value.'),
    ],
    covers: ['th-q6-6'],
  },
  {
    title: bi('Luồng người dùng và luồng nhân', 'User threads and kernel threads'),
    points: [
      bi('**Luồng người dùng (User threads)** nằm ở không gian người dùng và do **thư viện luồng** mức người dùng quản lý. Ba thư viện luồng chính: POSIX Pthreads, Windows threads, Java threads; cách cài đặt có thể khác nhau, ví dụ Windows threads dựa thẳng vào luồng nhân.', '**User threads** live in user space and are managed by a user-level **thread library**. The three main thread libraries: POSIX Pthreads, Windows threads, Java threads; they can be built differently, for example Windows threads rely directly on kernel threads.'),
      bi('**Luồng nhân (Kernel threads)** nằm ở không gian nhân, do **nhân hệ điều hành** hỗ trợ và quản lý trực tiếp. Hầu hết hệ điều hành đa dụng đều có: Windows, Linux, macOS, iOS, Android.', '**Kernel threads** live in kernel space and are supported and managed directly by the **operating system kernel**. Nearly all general-purpose systems have them: Windows, Linux, macOS, iOS, Android.'),
      bi('**Đối tượng được lập lịch lên CPU là luồng** (luồng nhân), không phải cả tiến trình, chương trình hay thư viện luồng. Luồng người dùng phải được ánh xạ vào một luồng nhân thì mới chạy được.', '**What is scheduled onto the CPU is a thread** (a kernel thread), not the whole process, the program or the thread library. A user thread must be mapped to a kernel thread to run.'),
      bi('**Đánh đổi**: thao tác trên luồng người dùng nhanh vì không cần vào nhân, nhưng nhân không biết đến chúng. Luồng nhân tốn chi phí hơn, bù lại nhân có thể cho mỗi luồng chạy trên một lõi riêng và chỉ chặn đúng luồng cần chờ.', '**Trade-off**: operations on user threads are fast because they need not enter the kernel, but the kernel does not know about them. Kernel threads cost more, but the kernel can run each on its own core and block only the thread that has to wait.'),
    ],
    covers: ['th-x9'],
  },
  {
    title: bi('Mô hình many-to-one (nhiều – một)', 'The many-to-one model'),
    points: [
      bi('**Many-to-one**: nhiều luồng người dùng được ánh xạ vào **một luồng nhân duy nhất**.', '**Many-to-one**: many user threads are mapped to **a single kernel thread**.'),
      bi('**Một luồng bị chặn thì tất cả bị chặn**: lời gọi hệ thống gây chờ sẽ chặn luồng nhân chung, nên cả tiến trình dừng. Nhân không tự tạo thêm luồng nhân mới để thay.', '**One thread blocking blocks all**: a blocking system call blocks the shared kernel thread, so the whole process stops. The kernel does not create another kernel thread to take over.'),
      bi('**Không chạy song song trên hệ đa lõi**: mỗi thời điểm chỉ một luồng được ở trong nhân, vì chỉ có một luồng nhân để cấp lõi.', '**No parallel execution on multicore**: only one thread can be in the kernel at a time, because there is only one kernel thread to give a core to.'),
      bi('Ưu điểm là quản lý luồng nhanh, làm ngay ở mức người dùng. Hiện nay rất ít hệ thống dùng. Ví dụ: Solaris Green Threads, GNU Portable Threads.', 'Its advantage is fast thread management, done entirely at user level. Few systems use it today. Examples: Solaris Green Threads, GNU Portable Threads.'),
    ],
    covers: ['th-q6-4', 'th-x2'],
  },
  {
    title: bi('Mô hình one-to-one (một – một)', 'The one-to-one model'),
    points: [
      bi('**One-to-one**: mỗi luồng người dùng được ánh xạ tới **một luồng nhân riêng**; tạo một luồng người dùng là tạo luôn một luồng nhân.', '**One-to-one**: each user thread is mapped to **its own kernel thread**; creating a user thread also creates a kernel thread.'),
      bi('**Ưu điểm**: mức độ đồng thời cao hơn many-to-one. Một luồng bị chặn thì luồng khác vẫn chạy, và nhiều luồng chạy song song được trên nhiều lõi.', '**Advantages**: more concurrency than many-to-one. When one thread blocks the others keep running, and several threads can run in parallel on several cores.'),
      bi('**Nhược điểm chính**: mỗi luồng người dùng kéo theo một luồng nhân nên tốn chi phí, vì vậy số luồng của mỗi tiến trình đôi khi bị giới hạn.', '**Main drawback**: every user thread brings a kernel thread with it, which costs overhead, so the number of threads per process is sometimes limited.'),
      bi('Ví dụ: **Windows, Linux**. Đây là mô hình phổ biến nhất hiện nay.', 'Examples: **Windows, Linux**. This is the most common model today.'),
    ],
    covers: ['th-q6-5', 'th-x3'],
  },
  {
    title: bi('Mô hình many-to-many và hai mức', 'The many-to-many and two-level models'),
    points: [
      bi('**Many-to-many (nhiều – nhiều)**: nhiều luồng người dùng được ánh xạ tới nhiều luồng nhân, với số luồng nhân **nhỏ hơn hoặc bằng** số luồng người dùng. Hệ điều hành tạo số luồng nhân vừa đủ.', '**Many-to-many**: many user threads are mapped to many kernel threads, where the number of kernel threads is **smaller than or equal to** the number of user threads. The operating system creates a sufficient number of kernel threads.'),
      bi('Nó tránh nhược điểm của cả hai mô hình kia: vẫn chạy song song được, một luồng bị chặn không chặn tất cả, và không phải tạo luồng nhân cho từng luồng người dùng.', 'It avoids the drawbacks of both other models: threads can still run in parallel, one blocked thread does not block all, and no kernel thread is needed for every user thread.'),
      bi('Ví dụ: Windows với gói ThreadFiber. Ngoài ra không phổ biến lắm.', 'Example: Windows with the ThreadFiber package. Otherwise it is not very common.'),
      bi('**Mô hình hai mức (Two-level model)**: giống many-to-many, chỉ thêm khả năng **gắn riêng (bind) một luồng người dùng với một luồng nhân**. Các luồng còn lại vẫn dùng chung nhóm luồng nhân.', '**Two-level model**: the same as many-to-many, plus the ability to **bind one user thread to one kernel thread**. The remaining threads still share the pool of kernel threads.'),
    ],
    table: {
      headers: [bi('Mô hình', 'Model'), bi('Một luồng chặn thì sao?', 'If one thread blocks?'), bi('Song song đa lõi?', 'Multicore parallelism?'), bi('Ví dụ', 'Example')],
      rows: [
        ['Many-to-one', bi('Tất cả bị chặn', 'All are blocked'), bi('Không', 'No'), 'Solaris Green Threads, GNU Portable Threads'],
        ['One-to-one', bi('Luồng khác vẫn chạy', 'Others keep running'), bi('Có', 'Yes'), 'Windows, Linux'],
        ['Many-to-many', bi('Luồng khác vẫn chạy', 'Others keep running'), bi('Có', 'Yes'), 'Windows ThreadFiber'],
        [bi('Hai mức', 'Two-level'), bi('Luồng khác vẫn chạy', 'Others keep running'), bi('Có', 'Yes'), bi('Many-to-many có thêm luồng gắn riêng', 'Many-to-many plus bound threads')],
      ],
    },
    covers: ['th-x4', 'th-q6-4', 'th-q6-5'],
  },
  {
    title: bi('Thư viện luồng và Pthreads', 'Thread libraries and Pthreads'),
    points: [
      bi('**Thư viện luồng (Thread library)** cung cấp cho lập trình viên API để tạo và quản lý luồng.', 'A **thread library** gives the programmer an API for creating and managing threads.'),
      bi('**Hai cách cài đặt**: hoàn toàn trong không gian người dùng (gọi hàm thư viện chỉ là lời gọi hàm thường), hoặc ở mức nhân, được hệ điều hành hỗ trợ (gọi hàm thư viện thường dẫn tới lời gọi hệ thống).', '**Two ways to implement it**: entirely in user space (calling the library is just an ordinary function call), or at kernel level with operating system support (calling the library usually leads to a system call).'),
      bi('**Pthreads** là API chuẩn POSIX (IEEE 1003.1c) để tạo và đồng bộ luồng, có thể được cung cấp ở mức người dùng hoặc mức nhân.', '**Pthreads** is the POSIX standard API (IEEE 1003.1c) for creating and synchronizing threads. It can be provided at user level or kernel level.'),
      bi('**Pthreads là đặc tả, không phải cài đặt**: nó quy định hành vi của thư viện, còn cài đặt thế nào là do nhà phát triển thư viện.', '**Pthreads is a specification, not an implementation**: it defines how the library behaves, and how to implement it is up to the library developers.'),
      bi('Pthreads phổ biến trong các hệ điều hành họ Unix, gồm Linux và macOS. Windows có thư viện riêng là Windows threads, còn luồng Java do JVM quản lý.', 'Pthreads is common in Unix-type operating systems, including Linux and macOS. Windows has its own library, Windows threads, and Java threads are managed by the JVM.'),
    ],
    covers: ['th-x5'],
  },
  {
    title: bi('Tạo và chờ luồng với Pthreads', 'Creating and joining threads with Pthreads'),
    points: [
      bi('`pthread_create(&tid, attr, func, arg)` tạo luồng mới chạy hàm `func` với tham số `arg`. `attr` là `NULL` thì dùng thuộc tính mặc định. Hàm trả về 0 nếu thành công.', '`pthread_create(&tid, attr, func, arg)` creates a new thread that runs the function `func` with the argument `arg`. If `attr` is `NULL`, default attributes are used. It returns 0 on success.'),
      bi('Hàm của luồng có dạng `void *func(void *arg)`. Kiểu luồng là `pthread_t`, khai báo trong `pthread.h`.', 'The thread function has the form `void *func(void *arg)`. The thread type is `pthread_t`, declared in `pthread.h`.'),
      bi('`pthread_join(tid, NULL)` làm luồng gọi **chờ** luồng `tid` kết thúc. Luồng chính cần gọi hàm này trước khi thoát, vì `main` trả về thì cả tiến trình và mọi luồng của nó kết thúc.', '`pthread_join(tid, NULL)` makes the calling thread **wait** for thread `tid` to finish. The main thread should call it before exiting, because when `main` returns the whole process and all its threads end.'),
      bi('**Thứ tự chạy không đoán trước được**: tạo luồng 0, 1, 2 theo thứ tự nhưng chúng có thể bắt đầu và kết thúc theo thứ tự khác, do bộ lập lịch quyết định. `pthread_join` chỉ bảo đảm luồng gọi đợi luồng kia xong, không quyết định thứ tự chạy.', '**The execution order is unpredictable**: threads 0, 1, 2 are created in order but may start and finish in another order, as the scheduler decides. `pthread_join` only guarantees that the caller waits for the other thread to finish; it does not set the running order.'),
    ],
    covers: [],
  },
  {
    title: bi('Luồng Java', 'Java threads'),
    points: [
      bi('Luồng Java do **máy ảo Java (JVM)** quản lý, không phải trình biên dịch `javac`, dispatcher hay shell. JVM thường cài đặt chúng dựa trên mô hình luồng của hệ điều hành bên dưới.', 'Java threads are managed by the **Java virtual machine (JVM)**, not by the `javac` compiler, the dispatcher or the shell. The JVM usually implements them with the thread model of the underlying operating system.'),
      bi('**Hai cách tạo**: kế thừa lớp `Thread`, hoặc cài đặt (implement) giao diện `Runnable` có phương thức `public abstract void run()`. **Thực hành tiêu chuẩn là cài đặt `Runnable`**.', '**Two ways to create one**: extend the `Thread` class, or implement the `Runnable` interface, which has the method `public abstract void run()`. **Standard practice is to implement `Runnable`**.'),
      bi('Lý do nên dùng `Runnable`: Java chỉ cho kế thừa một lớp, nên lớp cài đặt `Runnable` vẫn kế thừa được lớp khác.', 'Why `Runnable` is preferred: Java allows only one superclass, so a class that implements `Runnable` can still extend another class.'),
      bi('**Chạy luồng**: `Thread worker = new Thread(new Task()); worker.start();`. Phải gọi `start()` để có luồng mới; gọi thẳng `run()` thì chỉ là lời gọi hàm thường trong luồng hiện tại.', '**Starting a thread**: `Thread worker = new Thread(new Task()); worker.start();`. You must call `start()` to get a new thread; calling `run()` directly is just an ordinary method call in the current thread.'),
      bi('**Chờ luồng kết thúc**: `worker.join()`, đặt trong `try … catch (InterruptedException ie)`. Tương ứng với `pthread_join` của Pthreads.', '**Waiting for a thread to end**: `worker.join()`, placed in `try … catch (InterruptedException ie)`. It corresponds to `pthread_join` in Pthreads.'),
    ],
    covers: ['th-x6'],
  },
  {
    title: bi('Đa luồng ẩn (Implicit threading)', 'Implicit threading'),
    points: [
      bi('**Đa luồng ẩn**: việc tạo và quản lý luồng do **trình biên dịch và thư viện thời gian chạy** làm thay cho lập trình viên. Ngược lại là đa luồng tường minh (explicit), khi lập trình viên tự tạo luồng.', '**Implicit threading**: threads are created and managed by **compilers and run-time libraries** instead of the programmer. The opposite is explicit threading, where the programmer creates the threads.'),
      bi('Ngày càng phổ biến vì khi số luồng tăng, rất khó bảo đảm chương trình đúng nếu tự quản lý từng luồng.', 'It is increasingly popular because, as the number of threads grows, correctness is very hard to ensure when managing each thread by hand.'),
      bi('**Thread Pools**: tạo sẵn một số luồng nằm chờ việc; có yêu cầu thì giao cho một luồng rảnh. Đỡ tốn thời gian tạo luồng và giới hạn được tổng số luồng.', '**Thread pools**: a number of threads are created in advance and wait for work; a request is handed to an idle one. This saves thread creation time and limits the total number of threads.'),
      bi('**Fork-Join**: luồng cha tách (fork) thành các luồng con làm các phần việc, sau đó chờ chúng xong (join) rồi gộp kết quả.', '**Fork-join**: the parent thread forks child threads to do parts of the work, waits for them to finish (join) and then combines the results.'),
      bi('**OpenMP**: tập chỉ thị cho trình biên dịch cùng API cho C, C++ và FORTRAN; lập trình viên chỉ đánh dấu vùng chạy song song (parallel region).', '**OpenMP**: a set of compiler directives plus an API for C, C++ and FORTRAN; the programmer only marks the parallel regions.'),
      bi('**Grand Central Dispatch (GCD)**: công nghệ của Apple cho macOS và iOS; các khối việc được đưa vào hàng đợi điều phối rồi giao cho luồng trong một thread pool.', '**Grand Central Dispatch (GCD)**: Apple technology for macOS and iOS; blocks of work are placed in dispatch queues and assigned to threads from a thread pool.'),
      bi('**Intel Threading Building Blocks (TBB)**: thư viện C++ để thiết kế chương trình song song.', '**Intel Threading Building Blocks (TBB)**: a C++ library for designing parallel programs.'),
      bi('Đủ **năm phương pháp** là các mục trên. Many-to-one là mô hình ánh xạ luồng, semaphore là công cụ đồng bộ; cả hai không phải đa luồng ẩn.', 'These are all **five methods**. Many-to-one is a thread mapping model and a semaphore is a synchronization tool; neither is implicit threading.'),
    ],
    covers: ['th-x7'],
  },
];
