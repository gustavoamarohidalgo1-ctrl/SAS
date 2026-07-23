from django.db import models


class Client(models.Model):
    name = models.CharField(max_length=100)
    slug = models.SlugField(unique=True)
    schema_name = models.CharField(max_length=100, default='public')
    created_on = models.DateField(auto_now_add=True)
    is_active = models.BooleanField(default=True)
    paid_until = models.DateField(null=True, blank=True)
    on_trial = models.BooleanField(default=True)
    trial_ends = models.DateField(null=True, blank=True)

    class Meta:
        ordering = ['-created_on']

    def __str__(self):
        return self.name

    def save(self, *args, **kwargs):
        if not self.slug:
            self.slug = self.name.lower().replace(' ', '-')
        super().save(*args, **kwargs)


class Domain(models.Model):
    domain = models.CharField(max_length=253, unique=True)
    tenant = models.ForeignKey(Client, on_delete=models.CASCADE, related_name='domains')
    is_primary = models.BooleanField(default=True)

    def __str__(self):
        return self.domain
