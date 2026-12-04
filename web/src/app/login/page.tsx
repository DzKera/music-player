'use client';

import { Alert, Button, Card, Form, Input, Typography } from 'antd';

import { useState } from 'react';
import { useRouter } from 'next/navigation';

import { useAuth } from '../../store/auth';
import { getApiError } from '../../lib/api';

export default function LoginPage() {
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const login = useAuth((state) => state.login);
  const router = useRouter();

  const submit = async (values: { username: string; password: string }) => {
    setLoading(true);
    setError('');

    try {
      await login(values.username, values.password);
      router.replace('/');
    } catch (error) {
      setError(getApiError(error));
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card style={{ maxWidth: 420, margin: '24px auto' }}>
      <Typography.Title level={2}>Вход</Typography.Title>

      {error && <Alert type="error" message={error} style={{ marginBottom: 16 }} />}

      <Form layout="vertical" onFinish={submit}>
        <Form.Item
          name="username"
          label="Логин"
          rules={[
            {
              required: true,
              message: 'Введите логин',
            },
          ]}
        >
          <Input autoComplete="username" />
        </Form.Item>

        <Form.Item
          name="password"
          label="Пароль"
          rules={[
            {
              required: true,
              message: 'Введите пароль',
            },
          ]}
        >
          <Input.Password autoComplete="current-password" />
        </Form.Item>

        <Button type="primary" htmlType="submit" loading={loading} block>
          Войти
        </Button>
      </Form>
    </Card>
  );
}
