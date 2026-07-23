import { useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import { api } from '@/services/api';
import { useToast } from '@/components/ui/Toast';

interface CreateProjectData {
  name: string;
  description: string;
  status: string;
  priority: string;
  start_date: string;
  end_date: string;
}

export function useCreateProject() {
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  const { showToast } = useToast();

  return useMutation({
    mutationFn: (data: CreateProjectData) => api.post('/projects/projects/', data),
    onSuccess: (response) => {
      queryClient.invalidateQueries({ queryKey: ['projects'] });
      showToast('success', 'Project created successfully!');
      navigate(`/projects/${response.data.id}`);
    },
    onError: () => {
      showToast('error', 'Failed to create project');
    },
  });
}

export function useUpdateProject() {
  const queryClient = useQueryClient();
  const { showToast } = useToast();

  return useMutation({
    mutationFn: ({ id, data }: { id: number; data: Partial<CreateProjectData> }) =>
      api.patch(`/projects/projects/${id}/`, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['projects'] });
      showToast('success', 'Project updated successfully!');
    },
    onError: () => {
      showToast('error', 'Failed to update project');
    },
  });
}

export function useDeleteProject() {
  const queryClient = useQueryClient();
  const { showToast } = useToast();

  return useMutation({
    mutationFn: (id: number) => api.delete(`/projects/projects/${id}/`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['projects'] });
      showToast('success', 'Project deleted successfully');
    },
    onError: () => {
      showToast('error', 'Failed to delete project');
    },
  });
}
