import * as DocumentPicker from "expo-document-picker";
import { File, Paths } from "expo-file-system";
import * as Sharing from "expo-sharing";
import { BackupFileError } from "./errors";
import type { BackupFile, BackupFiles } from "./types";

// The UTI gives iOS the file type; the name already ends in .json, so iOS does not append another extension.
const SHARE_OPTIONS: Sharing.SharingOptions = { mimeType: "application/json", UTI: "public.json" };

/** The only file that talks to `expo-file-system`, `expo-sharing` and `expo-document-picker`. */
export class ExpoBackupFiles implements BackupFiles {
  async share({ name, text }: BackupFile): Promise<void> {
    try {
      if (!(await Sharing.isAvailableAsync())) throw new Error("Sharing is not available");
      const file = new File(Paths.cache, name);
      file.create({ overwrite: true });
      await file.write(text);
      await Sharing.shareAsync(file.uri, SHARE_OPTIONS);
    } catch (cause) {
      throw new BackupFileError("BACKUP_EXPORT_FAILED", { cause });
    }
  }

  async pick(): Promise<BackupFile | null> {
    try {
      // iOS does not promise to filter by a JSON MIME type, so any file is offered and the import validates it.
      const result = await DocumentPicker.getDocumentAsync({
        type: "*/*",
        copyToCacheDirectory: true,
        multiple: false,
      });
      if (result.canceled) return null;
      const [asset] = result.assets;
      if (!asset) return null;
      return { name: asset.name, text: await new File(asset.uri).text() };
    } catch (cause) {
      throw new BackupFileError("BACKUP_READ_FAILED", { cause });
    }
  }
}
