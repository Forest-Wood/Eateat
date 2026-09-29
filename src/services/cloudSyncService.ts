export type CloudUploadPayload = {
  userId: string;
  purpose: string;
  fields: Record<string, unknown>;
  desensitized: boolean;
  createdAt: string;
};

export type CloudUploadResult = {
  success: boolean;
  status: "not_implemented" | "mock_success" | "failed";
  message: string;
};

export async function uploadToCloudMock(
  _payload: CloudUploadPayload
): Promise<CloudUploadResult> {
  return {
    success: false,
    status: "not_implemented",
    message: "云端上传功能暂未实现，当前仅保留接口。"
  };
}
