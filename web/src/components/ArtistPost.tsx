'use client';

import { useState } from 'react';
import { Alert, Button, Form, Input, message, Modal, Upload } from 'antd';
import type { UploadFile } from 'antd';
import { PlusOutlined, UploadOutlined } from '@ant-design/icons';

import { getApiError } from '../lib/api';
import { createArtist, createdNotice } from '../lib/catalog';
import { useIsAdmin } from '../store/auth';

interface Values {
  name: string;
  info: string;
}

export function ArtistForm({ onSuccess }: { onSuccess: () => void }) {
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
    setLoading(true);
    setError('');
    try {
      const data = new FormData();
      data.append('name', values.name);
      data.append('info', values.info);
      const file = fileList[0]?.originFileObj;
      if (file) data.append('photo', file);

      await createArtist(data);
      message.success(createdNotice(isAdmin, 'Исполнитель'), 6);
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
        Добавить исполнителя
      </Button>

      <Modal title="Новый исполнитель" open={open} onCancel={close} footer={null} destroyOnHidden>
        {error && <Alert type="error" showIcon message={error} style={{ marginBottom: 16 }} />}

        <Form form={form} layout="vertical" onFinish={submit}>
          <Form.Item
            name="name"
            label="Имя"
            rules={[
              { required: true, whitespace: true, message: 'Введите имя' },
              { max: 60, message: 'Не больше 60 символов' },
            ]}
          >
            <Input />
          </Form.Item>

          <Form.Item
            name="info"
            label="Информация"
            rules={[
              { required: true, whitespace: true, message: 'Введите информацию' },
              { max: 250, message: 'Не больше 250 символов' },
            ]}
          >
            <Input.TextArea rows={3} showCount maxLength={250} />
          </Form.Item>

          <Form.Item label="Фото (необязательно)">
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
