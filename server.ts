import express from "express";
import path from "path";
import { fileURLToPath } from "url";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const __filename = typeof import.meta !== "undefined" && import.meta.url 
  ? fileURLToPath(import.meta.url) 
  : "";
const __dirname = __filename ? path.dirname(__filename) : "";

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // Initialize Gemini AI Client
  const apiKey = process.env.GEMINI_API_KEY;
  const ai = new GoogleGenAI({
    apiKey: apiKey || "",
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      }
    }
  });

  // API router or endpoints
  app.get("/api/health", (req, res) => {
    res.json({ status: "ok", mode: process.env.NODE_ENV, hasKey: !!apiKey });
  });

  app.post("/api/ai-import", async (req, res) => {
    try {
      const { text, classes = [], students = [], currentDate = new Date().toISOString().split('T')[0] } = req.body;

      if (!text || text.trim() === "") {
        return res.status(400).json({ error: "Nội dung yêu cầu trống. Vui lòng nhập thông tin cần xử lý." });
      }

      if (!apiKey) {
        return res.status(500).json({ 
          error: "Chưa cấu hình GEMINI_API_KEY. Vui lòng thêm khoá API trong mục Cài đặt (Settings > Secrets) để sử dụng tính năng này." 
        });
      }

      const prompt = `Bạn là một trợ lý ảo siêu thông minh và chính xác, chuyên gia hiểu và bóc tách dữ liệu từ ngôn ngữ tự nhiên thành danh sách các hành động có cấu trúc dạng JSON để đồng bộ hoá hệ thống quản lý lớp học.

Hôm nay là ngày: ${currentDate}.
Dưới đây là danh sách các Lớp học hiện tại trong hệ thống:
${JSON.stringify(classes, null, 2)}

Dưới đây là danh sách các Học sinh đang học trong hệ thống:
${JSON.stringify(students, null, 2)}

Nhiệm vụ của bạn là đọc và phân tích đoạn văn bản nhập liệu sau đây:
"${text}"

Hãy xác định xem người dùng muốn thực hiện một hoặc nhiều hành động nào, sau đó điền vào một mảng các sự vật tương ứng. Hỗ trợ các hành động sau:

1. 'ADD_CLASS': Thêm lớp học mới.
   Yêu cầu các trường dữ liệu:
   - name (string: Tên lớp, ví dụ "Lớp English Basic", "English 4A")
   - schedule (string: Lịch học, ví dụ "Thứ 2, Thứ 4 lúc 18h00 - 19h30", nếu không nhắc tới để trống "")
   - level (string: 'Beginner' | 'Intermediate' | 'Advanced')
   - isOneOnOne (boolean: true nếu là lớp học kèm riêng 1 kèm 1, gia sư, hoặc người dùng chỉ rõ là 1-1; mặc định false)

2. 'ADD_STUDENT': Đăng ký học sinh mới vào lớp học.
   Yêu cầu các trường dữ liệu:
   - className (string: Tên lớp muốn đưa học sinh vào. Hãy suy luận từ yêu cầu người dùng. Ví dụ nếu người dùng nói "cho Nam vào lớp Basic" và có một lớp hiện tại tên là "English Basic", hãy điền "English Basic")
   - classId (string: ID của lớp học tương ứng trong danh sách lớp học hiện tại có sẵn nếu khớp tên. Ví dụ "class_1", nếu không khớp được lớp có sẵn hãy để trống hoặc bỏ qua trường classId này)
   - name (string: Tên học sinh)
   - parentName (string: Tên phụ huynh, nếu không biết để "")
   - parentPhone (string: Số điện thoại phụ huynh, nếu không biết để "")
   - tuitionRate (number: Đơn giá học phí mỗi buổi hoặc mỗi tháng (VNĐ). Hãy bóc tách như "giá 200k" -> 200000, "150 ngàn" -> 150000. Nếu không nhắc mặc định là 100000)
   - discount (number: Tiền giảm trừ học phí (VNĐ). Mặc định là 0 nếu không nói gì)
   - active (boolean: mặc định true)
   - school (string: Trường học của bạn học sinh, VD "Lê Lợi", "An Dương Vương", "Phan Bội Châu")
   - materials (string: Sách học hoặc giáo trình, ví dụ "Extra and Friends", "Friends Global")
   - tuitionType (string: 'session' | 'month' - Hãy điền 'month' nếu học phí là theo tháng như 'học phí 3 triệu/tháng', hoặc 'session' nếu học phí theo buổi học như '350k/1 buổi'. Mặc định 'month')

3. 'ADD_EXPENSE': Ghi nhận chi tiêu lớp học.
   Yêu cầu các trường dữ liệu:
   - title (string: Tên sự việc chi tiêu, ví dụ "Mua bánh kẹo liên hoan", "Thay mực in tài liệu")
   - amount (number: Số tiền đã chi. Bóc tách thông minh từ văn bản, ví dụ "hết 150k" -> 150000)
   - date (string: Ngày chi tiêu YYYY-MM-DD. Nhận diện từ văn bản: nếu nói "ngày mai" hoặc "hôm qua" hoặc "hôm kia", lập ngày YYYY-MM-DD dựa trên hôm nay là ${currentDate}. Nếu nói "ngày 28/05/2026", lập ngày 2026-05-28. Nếu không đề cập ngày cụ thể, hãy mặc định là ngày hôm nay ${currentDate})
   - category (string: Phân loại chi tiêu, bắt buộc chọn một trong: 'party' | 'books' | 'stationery' | 'printing' | 'rewards' | 'other'. Quy tắc:
     + 'party': liên hoan tết thiếu nhi, dã ngoại, sinh nhật, kẹo, trà sữa, mua hoa quả...
     + 'books': mua giáo trình, sách, tài liệu tiếng anh ngoài...
     + 'stationery': bút mực, bảng viết, phấn, kẹp file, thước, học cụ...
     + 'printing': in tài liệu, photocoppy bài tập, photocopy đề thi, mực máy in...
     + 'rewards': khen thưởng, phần quà, giấy khen, quà học giỏi tháng...
     + 'other': chi tiêu khác như điện nước, wifi...)
   - notes (string: Mô tả hoặc ghi chú thêm từ người dùng)

4. 'UPDATE_PAYMENT': Đóng học phí / Ghi nhận thanh toán.
   Yêu cầu các trường dữ liệu:
   - className (string: Tên lớp của học sinh đó)
   - classId (string: ID lớp học hiện hữu khớp từ danh sách nếu tìm thấy)
   - studentName (string: tên học sinh nộp tiền)
   - studentId (string: ID học sinh hiện hữu khớp từ danh sách học sinh có sẵn trong hệ thống nếu có. Bạn hãy nhiệt tình đối chiếu tên gần đúng trong lớp học đó để lấy đúng studentId!)
   - month (string: Tháng đóng học phí định dạng YYYY-MM. Nếu không nói rõ tháng nào nộp tiền, hãy lấy tháng của ngày hiện tại dưới dạng YYYY-MM)
   - isPaid (boolean: mặc định true nếu người dùng ghi là đã đóng, đã đóng rồi, thanh toán học phí)
   - notes (string: Ghi chú đóng học phí bổ sung, ví dụ "Chuyển khoản momo", "Nộp tiền mặt")

5. 'RECORD_SCORE': Ghi nhận điểm số của học sinh qua một bài kiểm tra.
   Yêu cầu các trường dữ liệu:
   - className (string: Tên lớp)
   - classId (string: ID lớp tương ứng trong hệ thống)
   - studentName (string: Tên học sinh)
   - studentId (string: ID của học sinh tương ứng trong hệ thống)
   - date (string: Ngày ghi bài kiểm tra YYYY-MM-DD. Mặc định là hôm nay ${currentDate})
   - testName (string: Tên bài kiểm tra, ví dụ "Unit 1 Vocabulary", "Kiểm tra Học kì 1", "Bài tập về nhà 28/5")
   - score (number: Điểm số hệ 10. Ví dụ "được 8.5" -> 8.5, "9.5 điểm" -> 9.5)
   - category (string: bắt buộc chọn một trong: 'quiz' | 'midterm' | 'final' | 'homework' | 'skill')
   - notes (string: Nhận xét hoặc ghi chú của giáo viên)

Yêu cầu bóc tách thật khách quan và thông minh. Trả về đúng định dạng JSON yêu cầu. Không được thêm từ ngữ dư thừa ngoài cấu trúc JSON mảng.`;

      const response = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: prompt,
        config: {
          systemInstruction: "Bạn là một bộ phân giải ngôn ngữ tự nhiên (NLP parser) chuyên nghiệp. Nhiệm vụ của bạn là lắng nghe văn bản của người dùng, ánh xạ vào danh sách các học sinh và lớp học có sẵn để lấy ID phù hợp, và trả về một mảng JSON chứa các hành động đã phân tách được. Không thêm bình luận, giải thích hay markdown code blocks ngoài luồng, hãy trả về kết quả JSON siêu chuẩn.",
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.ARRAY,
            description: "Mảng chứa danh sách các hành động phân giải được",
            items: {
              type: Type.OBJECT,
              properties: {
                type: {
                  type: Type.STRING,
                  description: "Loại hành động: ADD_CLASS hoặc ADD_STUDENT hoặc ADD_EXPENSE hoặc UPDATE_PAYMENT hoặc RECORD_SCORE"
                },
                data: {
                  type: Type.OBJECT,
                  description: "Dữ liệu chi tiết của hành động tương ứng",
                  properties: {
                    // ADD_CLASS fields
                    name: { type: Type.STRING, description: "Tên lớp học hoặc tên học sinh" },
                    schedule: { type: Type.STRING, description: "Lịch học của lớp mới" },
                    level: { type: Type.STRING, description: "Beginner, Intermediate, hoặc Advanced" },
                    isOneOnOne: { type: Type.BOOLEAN, description: "Có phải là lớp gia sư 1 kèm 1 hay không" },

                    // ADD_STUDENT fields
                    className: { type: Type.STRING, description: "Tên lớp học để gán hoặc tìm kiếm" },
                    classId: { type: Type.STRING, description: "ID của lớp nếu tìm thấy khớp mẫu" },
                    parentName: { type: Type.STRING, description: "Tên phụ huynh học sinh" },
                    parentPhone: { type: Type.STRING, description: "Số điện thoại phụ huynh" },
                    tuitionRate: { type: Type.NUMBER, description: "Đơn giá học phí mỗi buổi học" },
                    discount: { type: Type.NUMBER, description: "Giảm trừ học phí cố định" },
                    active: { type: Type.BOOLEAN, description: "Trạng thái hoạt động" },
                    school: { type: Type.STRING, description: "Trường học của học sinh" },
                    materials: { type: Type.STRING, description: "Sách giáo trình tài liệu đang học" },
                    tuitionType: { type: Type.STRING, description: "Kiểu học phí: session hoặc month" },

                    // ADD_EXPENSE fields
                    title: { type: Type.STRING, description: "Tên khoản chi tiêu" },
                    amount: { type: Type.NUMBER, description: "Số tiền chi tiêu hoặc điểm số" },
                    date: { type: Type.STRING, description: "Ngày dạng YYYY-MM-DD" },
                    category: { type: Type.STRING, description: "Thể loại (phụ thuộc vào loại Type)" },
                    notes: { type: Type.STRING, description: "Nhận xét, ghi chú bổ sung" },

                    // Giao dịch thanh toán / điểm số
                    studentName: { type: Type.STRING, description: "Tên học sinh" },
                    studentId: { type: Type.STRING, description: "ID của học sinh nếu tìm thấy khớp" },
                    month: { type: Type.STRING, description: "Tháng đóng học phí dạng YYYY-MM" },
                    isPaid: { type: Type.BOOLEAN, description: "Trạng thái đã thu hay chưa" },
                    testName: { type: Type.STRING, description: "Tên bài kiểm tra" },
                    score: { type: Type.NUMBER, description: "Điểm số đạt được" }
                  }
                }
              },
              required: ["type", "data"]
            }
          }
        },
      });

      const parsedResponse = JSON.parse(response.text || "[]");
      res.json({ success: true, actions: parsedResponse });
    } catch (apiError: any) {
      console.error("AI Smart Parser Error:", apiError);
      res.status(500).json({ error: apiError.message || "Không thể phân giải văn bản thông qua AI. Vui lòng kiểm tra cấu hình mạng hoặc khoá API." });
    }
  });

  app.post("/api/ai-suggest-topic", async (req, res) => {
    try {
      const { curriculumName, bookType, unitNumber, unitTitle, topicName = "" } = req.body;

      if (!curriculumName || !unitNumber) {
        return res.status(400).json({ error: "Thiếu thông tin giáo trình hoặc Unit để gợi ý." });
      }

      if (!apiKey) {
        return res.status(500).json({ 
          error: "Chưa cấu hình GEMINI_API_KEY. Vui lòng thêm khoá API trong mục Cài đặt (Settings > Secrets) để sử dụng tính năng này." 
        });
      }

      const prompt = `Bạn là một chuyên gia giáo dục và biên soạn giáo án tiếng Anh giàu kinh nghiệm cho học sinh Việt Nam.
Nhiệm vụ của bạn là soạn thảo một giáo án chi tiết và siêu thực tế dựa trên thông tin sau:
- Giáo trình: ${curriculumName}
- Bộ sách / Trình độ: ${bookType}
- Bài học: ${unitNumber} ${unitTitle ? `- Tiêu đề: ${unitTitle}` : ""}
${topicName ? `- Tên phần học/Chủ điểm yêu cầu: ${topicName}` : "- Gợi ý ngẫu nhiên một chủ điểm học quan trọng trong bài học này (Ví dụ: Từ vựng & Đọc hiểu, Ngữ pháp, hoặc Listening & Speaking)"}

Hãy đề xuất các phần giáo án có cấu trúc chính xác sau:
1. name (Tên chủ điểm học): Tên phân môn/Chủ điểm, ví dụ "Vocabulary & Reading - Technology" hoặc "Grammar - Passive Voice". Hãy viết ngắn gọn từ 3 đến 8 từ.
2. focus (Trọng tâm lý thuyết): Nội dung lý thuyết ngữ pháp cốt lõi hoặc danh sách từ vựng trọng tâm. Viết bằng TIẾNG VIỆT, giải thích cực kì chi tiết, dễ hiểu, kèm ví dụ song ngữ Anh - Việt.
3. exercises (Bài tập lớp): Đưa ra đề xuất chi tiết các bài tập thực hành trên lớp. Ví dụ: Làm bài tập 1, 2 trang... trong SGK, hoặc cho học sinh đấu nhóm đặt câu, thảo luận cụm từ. Thật thực dụng và cụ thể.
4. homework (Bài tập về nhà): Thiết lập rõ ràng các bài tập dọn về nhà (ví dụ: làm bài 3-4 trang... Sách bài tập Workbook; chép phạt từ vựng mới mỗi từ 2 dòng). Rõ ràng để bất kì giáo viên nào cũng giao bài được.
5. teacherGuide (Hướng dẫn sư phạm cho giáo viên khác): Chi tiết các hoạt động bổ trợ sư phạm của giáo viên đứng lớp. Hãy đưa ra ít nhất 1 ý tưởng trò chơi Warm-up khoảng 5-10 phút vô cùng vui nhộn phù hợp lứa tuổi, và hướng dẫn chia nhóm, chấm điểm thưởng sticker.

Hãy viết nội dung bằng TIẾNG VIỆT (ngoại trừ các ví dụ tiếng Anh đi kèm). Nội dung phải học thuật cao, cực kì chi tiết, không sáo rỗng, và bám sát chính xác chương trình học của bộ sách Global Success/Family Friends.`;

      const response = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: prompt,
        config: {
          systemInstruction: "Bạn là một trợ lý biên soạn giáo án tiếng Anh chuyên nghiệp. Bạn trả về kết quả dưới dạng JSON chi tiết, có cấu trúc rõ ràng và luôn viết bằng tiếng Việt sinh động, học thuật.",
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              name: { type: Type.STRING, description: "Tên chủ điểm học gợi ý ngắn gọn" },
              focus: { type: Type.STRING, description: "Trọng tâm lý thuyết ngữ pháp, từ vựng cụ thể kèm ví dụ chi tiết" },
              exercises: { type: Type.STRING, description: "Bài tập thực hành mẫu tại lớp" },
              homework: { type: Type.STRING, description: "Yêu cầu bài tập dặn về nhà dứt khoát" },
              teacherGuide: { type: Type.STRING, description: "Giao án dặn dò trò chơi khởi động dành cho giáo viên khác" }
            },
            required: ["name", "focus", "exercises", "homework", "teacherGuide"]
          }
        }
      });

      const parsedResponse = JSON.parse(response.text || "{}");
      res.json({ success: true, suggestion: parsedResponse });
    } catch (apiError: any) {
      console.error("AI Lesson Suggestion Error:", apiError);
      res.status(500).json({ error: apiError.message || "Gặp lỗi khi lấy gợi ý bài học từ AI." });
    }
  });

  // Enable Vite middleware in development mode
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    // Serve static files in production mode
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  // Bind to 0.0.0.0 and port 3000
  app.listen(PORT, "0.0.0.0", () => {
    console.log(`[BACKEND SERVER] Trợ lý Giáo viên Tiếng Anh - Running on port ${PORT}`);
  });
}

startServer();
