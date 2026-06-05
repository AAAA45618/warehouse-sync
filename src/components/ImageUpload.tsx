import React, { useRef, useState } from 'react';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import IconButton from '@mui/material/IconButton';
import Typography from '@mui/material/Typography';
import CircularProgress from '@mui/material/CircularProgress';
import PhotoCameraIcon from '@mui/icons-material/PhotoCamera';
import DeleteIcon from '@mui/icons-material/Delete';

interface ImageUploadProps {
  value: string;       // imageUrl (base64 data URL)
  onChange: (imageUrl: string) => void;
  label?: string;
}

/** 将文件转为 base64 Data URL */
function fileToBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

/** 压缩图片（限制最大宽度 1200px，质量 0.8） */
function compressImage(base64: string, maxWidth = 1200, quality = 0.8): Promise<string> {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => {
      if (img.width <= maxWidth) {
        resolve(base64);
        return;
      }
      const canvas = document.createElement('canvas');
      const ratio = maxWidth / img.width;
      canvas.width = maxWidth;
      canvas.height = img.height * ratio;
      const ctx = canvas.getContext('2d')!;
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      resolve(canvas.toDataURL('image/jpeg', quality));
    };
    img.src = base64;
  });
}

const ImageUpload: React.FC<ImageUploadProps> = ({ value, onChange, label = '上传装备照片' }) => {
  const inputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(true);
    try {
      let base64 = await fileToBase64(file);
      // 压缩大图
      if (file.size > 500 * 1024) { // > 500KB 时压缩
        base64 = await compressImage(base64);
      }
      onChange(base64);
    } catch (err) {
      console.error('Failed to process image:', err);
    } finally {
      setUploading(false);
    }
    // Reset input so same file can be re-selected
    e.target.value = '';
  };

  return (
    <Box>
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        capture="environment"
        style={{ display: 'none' }}
        onChange={handleFileChange}
      />

      {uploading ? (
        <Box sx={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          height: 80,
          border: '1px dashed',
          borderColor: 'divider',
          borderRadius: 2,
        }}>
          <CircularProgress size={28} sx={{ color: '#10218D' }} />
          <Typography variant="caption" color="text.secondary" sx={{ mt: 1 }}>
            处理中...
          </Typography>
        </Box>
      ) : value ? (
        <Box sx={{ position: 'relative', display: 'inline-block', width: '100%' }}>
          <img
            src={value}
            alt="装备图片"
            style={{
              width: '100%',
              maxHeight: 200,
              objectFit: 'cover',
              borderRadius: 8,
              display: 'block',
            }}
          />
          <IconButton
            size="small"
            onClick={() => onChange('')}
            sx={{
              position: 'absolute',
              top: 4,
              right: 4,
              bgcolor: 'rgba(0,0,0,0.5)',
              color: 'white',
              '&:hover': { bgcolor: 'rgba(0,0,0,0.7)' },
            }}
          >
            <DeleteIcon fontSize="small" />
          </IconButton>
          <Button
            size="small"
            variant="outlined"
            startIcon={<PhotoCameraIcon />}
            onClick={() => inputRef.current?.click()}
            sx={{ mt: 1, width: '100%' }}
          >
            重新选择
          </Button>
        </Box>
      ) : (
        <Button
          variant="outlined"
          startIcon={<PhotoCameraIcon />}
          onClick={() => inputRef.current?.click()}
          fullWidth
          sx={{
            height: 80,
            borderStyle: 'dashed',
            color: 'text.secondary',
            borderColor: 'divider',
          }}
        >
          <Box sx={{ textAlign: 'center' }}>
            <Typography variant="body2">{label}</Typography>
            <Typography variant="caption" color="text.disabled">
              点击拍照或选择图片
            </Typography>
          </Box>
        </Button>
      )}
    </Box>
  );
};

export default ImageUpload;
