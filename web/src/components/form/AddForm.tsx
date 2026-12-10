'use client';

import { useState } from 'react';
import { Alert, Button, Form, Input, InputNumber, message, Modal, Upload } from 'antd';
import type { UploadFile } from 'antd';
import { PlusOutlined, UploadOutlined } from '@ant-design/icons';

import { getApiError } from '../../lib/api';
import { createAlbum, createdNotice } from '../../lib/catalog';
import { useIsAdmin } from '../../store/auth';

interface Values {
  name: string;
  year: number;
}

export function AlbumForm({ artistId, onSuccess }: { artistId: string; onSuccess: () => void }) {
  const [form] = Form.useForm<Values>();
  const [open, setOpen] = useState(false);
  const [fileList, setFileList] = useState<UploadFile[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const isAdmin = useIsAdmin();

  const close = () => {
    setOpen(false);
    setError('');
    form.resetFields();
    setFileList([]);
  };

  const submit = async (values: Values) => {
    const file = fileList[0]?.originFileObj;
    if (!file) {
      setError('Выберите обложку альбома');
      return;
    }

    setLoading(true);
    setError('');
    try {
      const data = new FormData();
      data.append('name', values.name);
      data.append('year', String(values.year));
      data.append('artistId', artistId);
      data.append('img', file);

      await createAlbum(data);
      message.success(createdNotice(isAdmin, 'Альбом'), 6);
      close();
      onSuccess();
    } catch (e) {
      setError(getApiError(e));
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <Button icon={<PlusOutlined />} onClick={() => setOpen(true)}>
        Добавить альбом
      </Button>

      <Modal title="Новый альбом" open={open} onCancel={close} footer={null} destroyOnHidden>
        {error && <Alert type="error" showIcon message={error} style={{ marginBottom: 16 }} />}

        <Form form={form} layout="vertical" onFinish={submit}>
          <Form.Item
            name="name"
            label="Название"
            rules={[
              { required: true, whitespace: true, message: 'Введите название' },
              { max: 60, message: 'Не больше 60 символов' },
            ]}
          >
            <Input />
          </Form.Item>

          <Form.Item name="year" label="Год" rules={[{ required: true, message: 'Укажите год' }]}>
            <InputNumber min={1900} max={2100} precision={0} style={{ width: '100%' }} />
          </Form.Item>

          <Form.Item label="Обложка" required>
            <Upload
              accept="image/*"
              maxCount={1}
              fileList={fileList}
              beforeUpload={() => false}
              onChange={({ fileList: next }) => setFileList(next)}
            >
              <Button icon={<UploadOutlined />}>Выбрать изображение</Button>
            </Upload>
          </Form.Item>

          <Button type="primary" htmlType="submit" loading={loading} block>
            {isAdmin ? 'Создать' : 'Отправить на модерацию'}
          </Button>
        </Form>
      </Modal>
    </>
  );
}
