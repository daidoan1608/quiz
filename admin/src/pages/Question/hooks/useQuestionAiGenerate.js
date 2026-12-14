import { useCallback, useEffect, useMemo, useState } from "react";
import { Form } from "antd";
import { getApiErrorMessage } from "../../../api/axiosConfig";
import { categoryApi, subjectApi } from "../../../api/services";
import { chapterApi, questionApi } from "../../../api/services/contentApi";
import { appMessage as message } from "../../../utils/ui/messageService";

const ALLOWED_EXTENSIONS = [".pdf", ".docx", ".txt"];
const MAX_FILE_SIZE_MB = 10;

export const useQuestionAiGenerate = ({ onSuccess }) => {
  const [form] = Form.useForm();
  const [categories, setCategories] = useState([]);
  const [subjects, setSubjects] = useState([]);
  const [chapters, setChapters] = useState([]);
  const [isChaptersEmpty, setIsChaptersEmpty] = useState(false);

  const [selectedFile, setSelectedFile] = useState(null);
  const [generating, setGenerating] = useState(false);
  const [saving, setSaving] = useState(false);
  const [errorAlert, setErrorAlert] = useState(null);

  const [generationMeta, setGenerationMeta] = useState(null);
  const [previewQuestions, setPreviewQuestions] = useState([]);
  const [selectedKeys, setSelectedKeys] = useState([]);

  const fetchCategories = useCallback(async () => {
    try {
      setCategories(await categoryApi.getAll());
    } catch {
      message.error("Không thể tải danh sách khoa.");
    }
  }, []);

  useEffect(() => {
    fetchCategories();
  }, [fetchCategories]);

  const clearPreview = useCallback(() => {
    setGenerationMeta(null);
    setPreviewQuestions([]);
    setSelectedKeys([]);
    setErrorAlert(null);
  }, []);

  const handleCategoryChange = async (categoryId) => {
    form.setFieldsValue({ subjectId: null, chapterId: null });
    setSubjects([]);
    setChapters([]);
    setIsChaptersEmpty(false);
    clearPreview();

    if (!categoryId) return;

    try {
      const subjectData = await subjectApi.getByCategory(categoryId);
      setSubjects(subjectData);
      if (subjectData.length === 0) {
        message.warning("Khoa này chưa có môn học nào.");
      }
    } catch {
      message.error("Không thể tải danh sách môn học.");
    }
  };

  const handleSubjectChange = async (subjectId) => {
    form.setFieldsValue({ chapterId: null });
    setChapters([]);
    setIsChaptersEmpty(false);
    clearPreview();

    if (!subjectId) return;

    try {
      const data = await chapterApi.getBySubject(subjectId);
      if (data.length > 0) {
        setChapters(data);
      } else {
        setIsChaptersEmpty(true);
        message.warning("Môn học này chưa có chương nào.");
      }
    } catch {
      setIsChaptersEmpty(true);
      message.error("Không thể tải danh sách chương.");
    }
  };

  const handleChapterChange = () => {
    clearPreview();
  };

  const uploadProps = useMemo(
    () => ({
      accept: ALLOWED_EXTENSIONS.join(","),
      multiple: false,
      maxCount: 1,
      fileList: selectedFile ? [selectedFile] : [],
      beforeUpload: (file) => {
        const lowerName = (file.name || "").toLowerCase();
        const isSupported = ALLOWED_EXTENSIONS.some((ext) => lowerName.endsWith(ext));
        if (!isSupported) {
          message.error("Chỉ hỗ trợ file tài liệu định dạng .pdf, .docx hoặc .txt!");
          return false;
        }
        if (file.size / 1024 / 1024 > MAX_FILE_SIZE_MB) {
          message.error(`Dung lượng file không được vượt quá ${MAX_FILE_SIZE_MB}MB!`);
          return false;
        }
        setSelectedFile(file);
        setErrorAlert(null);
        return false;
      },
      onRemove: () => {
        setSelectedFile(null);
        clearPreview();
      },
    }),
    [clearPreview, selectedFile]
  );

  const handleGenerate = async (values) => {
    if (!selectedFile) {
      message.error("Vui lòng chọn file tài liệu (.pdf, .docx hoặc .txt)!");
      return;
    }

    if (isChaptersEmpty || chapters.length === 0) {
      message.error("Môn học chưa có chương. Vui lòng tạo chương trước.");
      return;
    }

    setGenerating(true);
    setErrorAlert(null);
    setPreviewQuestions([]);
    setSelectedKeys([]);
    setGenerationMeta(null);

    try {
      const formData = new FormData();
      formData.append("file", selectedFile);
      formData.append("chapterId", values.chapterId);
      formData.append("numberOfQuestions", values.numberOfQuestions || 5);
      if (values.difficulty) {
        formData.append("difficulty", values.difficulty);
      }
      formData.append("saveToDatabase", "false");

      const result = await questionApi.generateFromFile(formData);
      const list = (result?.questions || []).map((q, index) => ({
        ...q,
        _key: `${Date.now()}-${index}`,
      }));

      if (list.length === 0) {
        setErrorAlert({
          title: "AI không sinh được câu hỏi nào",
          description: "Vui lòng kiểm tra lại nội dung tài liệu hoặc thử với tài liệu rõ ràng hơn.",
        });
        return;
      }

      const selectedSubject = subjects.find((s) => s.subjectId === values.subjectId);
      const selectedChapter = chapters.find((c) => c.chapterId === values.chapterId);

      setGenerationMeta({
        fileName: result?.fileName || selectedFile.name,
        provider: result?.provider || "AI",
        totalGenerated: list.length,
        subjectId: values.subjectId,
        chapterId: values.chapterId,
        subjectName: selectedSubject?.name || "",
        chapterName: selectedChapter?.name || "",
      });
      setPreviewQuestions(list);
      setSelectedKeys(list.map((item) => item._key));
      message.success(`AI đã sinh ${list.length} câu hỏi. Vui lòng xem trước và chọn câu để lưu.`);
    } catch (error) {
      const errMsg = getApiErrorMessage(
        error,
        "Không thể sinh câu hỏi từ tài liệu. Vui lòng thử lại."
      );
      setErrorAlert({
        title: "Không thể sinh câu hỏi",
        description: errMsg,
      });
      message.error(errMsg);
    } finally {
      setGenerating(false);
    }
  };

  const toggleSelectQuestion = (key) => {
    setSelectedKeys((prev) =>
      prev.includes(key) ? prev.filter((item) => item !== key) : [...prev, key]
    );
  };

  const selectAllQuestions = () => {
    setSelectedKeys(previewQuestions.map((item) => item._key));
  };

  const deselectAllQuestions = () => {
    setSelectedKeys([]);
  };

  const removePreviewQuestion = (key) => {
    setPreviewQuestions((prev) => prev.filter((item) => item._key !== key));
    setSelectedKeys((prev) => prev.filter((item) => item !== key));
  };

  const handleSaveSelected = async () => {
    if (!generationMeta?.subjectId || !generationMeta?.chapterId) {
      message.error("Thiếu thông tin môn học hoặc chương đích.");
      return;
    }

    const toSave = previewQuestions.filter((item) => selectedKeys.includes(item._key));
    if (toSave.length === 0) {
      message.warning("Vui lòng chọn ít nhất 1 câu hỏi để lưu.");
      return;
    }

    setSaving(true);
    let savedCount = 0;
    const failedKeys = [];

    for (const item of toSave) {
      try {
        await questionApi.create({
          content: item.content,
          difficulty: item.difficulty || "MEDIUM",
          subjectId: generationMeta.subjectId,
          chapterId: generationMeta.chapterId,
          imageUrl: null,
          questionType: "SINGLE_CHOICE",
          examEnabled: true,
          practiceEnabled: true,
          answers: (item.answers || []).map((ans) => ({
            content: ans.content,
            isCorrect: Boolean(ans.isCorrect),
          })),
        });
        savedCount += 1;
      } catch {
        failedKeys.push(item._key);
      }
    }

    setSaving(false);

    if (failedKeys.length === 0) {
      message.success(`Đã lưu thành công ${savedCount} câu hỏi vào ngân hàng đề!`);
      onSuccess?.();
      return;
    }

    if (savedCount > 0) {
      message.warning(
        `Đã lưu ${savedCount}/${toSave.length} câu hỏi. Còn ${failedKeys.length} câu lưu thất bại, bạn có thể thử lưu lại.`
      );
      setPreviewQuestions((prev) => prev.filter((item) => failedKeys.includes(item._key)));
      setSelectedKeys(failedKeys);
    } else {
      message.error("Lưu câu hỏi thất bại. Vui lòng kiểm tra quyền hoặc thử lại.");
    }
  };

  return {
    form,
    categories,
    subjects,
    chapters,
    isChaptersEmpty,
    selectedFile,
    generating,
    saving,
    errorAlert,
    generationMeta,
    previewQuestions,
    selectedKeys,
    uploadProps,
    handleCategoryChange,
    handleSubjectChange,
    handleChapterChange,
    handleGenerate,
    toggleSelectQuestion,
    selectAllQuestions,
    deselectAllQuestions,
    removePreviewQuestion,
    handleSaveSelected,
  };
};
