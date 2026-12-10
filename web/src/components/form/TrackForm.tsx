'use client';

import { useState } from 'react';
import { Alert, Button, Form, Input, InputNumber, message, Modal, Upload } from 'antd';
import type { UploadFile } from 'antd';
import { UploadOutlined } from '@ant-design/icons';

import { api, getApiError } from '@/src/lib/api';
import { createdNotice } from '@/src/lib/catalog';
import { useIsAdmin } from '@/src/store/auth';

interface TrackFormValues {
  name: string;
  duration?: string;
  number?: number;
}

interface TrackFormProps {
  albumId: string;
  onSuccess: () => void;
}

export function TrackForm({ albumId, onSuccess }: TrackFormProps) {
  const [form] = Form.useForm<TrackFormValues>();
  const [open, setOpen] = useState(false);
  const [fileList, setFileList] = useState<UploadFile[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const isAdmin = useIsAdmin();

  const handleSubmit = async (values: TrackFormValues) => {
    try {
      setLoading(true);
      setError('');

      const formData = new FormData();
      formData.append('name', values.name);
      formData.append('albumId', albumId);

      if (values.duration) {
        formData.append('duration', values.duration);
      }

      if (values.number !== undefined && values.number !== null) {
        formData.append('number', String(values.number));
      }

      const file = fileList[0]?.originFileObj;
      if (file) {
        formData.append('audio', file);
      }

      await api.post('/track', formData);

      message.success(createdNotice(isAdmin, 'Композиция'), 6);

      form.resetFields();
      setFileList([]);
      setOpen(false);
      onSuccess();
    } catch (e) {
      setError(getApiError(e));
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = () => {
    setOpen(false);
    setError('');
    form.resetFields();
    setFileList([]);
  };

  return (
    <>
      <Button type="primary" onClick={() => setOpen(true)}>
        Добавить песню
      </Button>

      <Modal
        title="Добавление композиции"
        open={open}
        onCancel={handleCancel}
        footer={null}
        destroyOnHidden
      >
        {error && <Alert type="error" showIcon message={error} style={{ marginBottom: 16 }} />}

        <Form form={form} layout="vertical" onFinish={handleSubmit}>
          <Form.Item
            name="name"
            label="Название"
            rules={[{ required: true, message: 'Введите название' }]}
          >
            <Input placeholder="Название композиции" />
          </Form.Item>

          <Form.Item
            name="duration"
            label="Длительность"
            rules={[{ pattern: /^\d{1,2}:[0-5]\d$/, message: 'Формат: 3:10' }]}
          >
            <Input placeholder="3:10 (необязательно)" />
          </Form.Item>

          <Form.Item name="number" label="Номер композиции">
            <InputNumber min={1} placeholder="Автоматически" style={{ width: '100%' }} />
          </Form.Item>

          <Form.Item label="MP3-файл">
            <Upload
              accept=".mp3,audio/mpeg"
              maxCount={1}
              fileList={fileList}
              beforeUpload={() => false}
              onChange={({ fileList: newFileList }) => setFileList(newFileList)}
            >
              <Button icon={<UploadOutlined />}>Выбрать MP3</Button>
            </Upload>
          </Form.Item>

          <Button type="primary" htmlType="submit" loading={loading} block>
            {isAdmin ? 'Добавить композицию' : 'Отправить на модерацию'}
          </Button>
        </Form>
      </Modal>
    </>
  );
}
