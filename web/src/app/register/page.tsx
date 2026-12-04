'use client';

import { Alert, Button, Card, Form, Input, Typography } from 'antd';

import { useState } from 'react';
import { useRouter } from 'next/navigation';

import { useAuth } from '../../store/auth';
import { getApiError } from '../../lib/api';

export default function RegisterPage() {
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const register = useAuth((state) => state.register);
  const router = useRouter();

  const submit = async (values: { username: string; password: string }) => {
    setLoading(true);
    setError('');

    try {
      await register(values.username, values.password);
      router.push('/login?registered=1');
    } catch (error) {
      setError(getApiError(error));
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card style={{ maxWidth: 420, margin: '24px auto' }}>
      <Typography.Title level={2}>Регистрация</Typography.Title>

      {error && <Alert type="error" message={error} style={{ marginBottom: 16 }} />}

      <Form layout="vertical" onFinish={submit}>
        <Form.Item
          name="username"
          label="Логин"
          rules={[
            { required: true, message: 'Введите логин' },
            { min: 3, message: 'Минимум 3 символа' },
            { max: 32, message: 'Максимум 32 символа' },
          ]}
        >
          <Input autoComplete="username" />
        </Form.Item>

        <Form.Item
          name="password"
          label="Пароль"
          rules={[
            { required: true, message: 'Введите пароль' },
            { min: 8, message: 'Минимум 8 символов' },
            { max: 128 },
          ]}
        >
          <Input.Password autoComplete="new-password" />
        </Form.Item>

        <Form.Item
          name="confirmPassword"
          label="Повторите пароль"
          dependencies={['password']}
          rules={[
            { required: true, message: 'Повторите пароль' },
            ({ getFieldValue }) => ({
              validator(_, value) {
                if (!value || getFieldValue('password') === value) {
                  return Promise.resolve();
                }

                return Promise.reject(new Error('Пароли не совпадают'));
              },
            }),
          ]}
        >
          <Input.Password autoComplete="new-password" />
        </Form.Item>

        <Button type="primary" htmlType="submit" loading={loading} block>
          Зарегистрироваться
        </Button>
      </Form>
    </Card>
  );
}
