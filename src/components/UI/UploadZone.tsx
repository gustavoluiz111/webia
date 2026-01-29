import { useDropzone } from 'react-dropzone';
import { Upload } from 'lucide-react';
import clsx from 'clsx';
import { useCallback } from 'react';

interface UploadZoneProps {
    onUpload: (url: string, name: string) => void;
}

export const UploadZone = ({ onUpload }: UploadZoneProps) => {
    const onDrop = useCallback((acceptedFiles: File[]) => {
        acceptedFiles.forEach((file) => {
            const reader = new FileReader();
            reader.onload = () => {
                const result = reader.result as string;
                // Create a clean name from filename
                const name = file.name.split('.')[0].slice(0, 10);
                onUpload(result, name);
            };
            reader.readAsDataURL(file);
        });
    }, [onUpload]);

    const { getRootProps, getInputProps, isDragActive } = useDropzone({
        onDrop,
        accept: {
            'image/*': []
        }
    });

    return (
        <div
            {...getRootProps()}
            className={clsx(
                "glass-panel upload-zone",
                isDragActive && "active"
            )}
            style={{
                position: 'absolute',
                top: '20px',
                right: '20px',
                width: '60px',
                height: '60px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer',
                zIndex: 20,
                transition: 'all 0.2s ease'
            }}
            title="Upload your own face (Image)"
        >
            <input {...getInputProps()} />
            <Upload size={24} color={isDragActive ? '#00f3ff' : 'white'} />
        </div>
    );
};
