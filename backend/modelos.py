"""Arquitetura cgan_conv_v1, compatível com os notebooks didáticos."""
import torch
from torch import nn

# A mesma definição é incluída no notebook 03 para permitir leitura independente.
DIM_RUIDO = 100
class GeradorCondicional(nn.Module):
    def __init__(self):
        super().__init__()
        self.classe = nn.Embedding(10, 10)
        self.rede = nn.Sequential(
            nn.ConvTranspose2d(DIM_RUIDO + 10, 128, 7, 1, 0, bias=False),
            nn.BatchNorm2d(128), nn.ReLU(True),
            nn.ConvTranspose2d(128, 64, 4, 2, 1, bias=False),
            nn.BatchNorm2d(64), nn.ReLU(True),
            nn.ConvTranspose2d(64, 1, 4, 2, 1, bias=False), nn.Tanh())

    def forward(self, ruido, rotulos):
        condicao = self.classe(rotulos).view(-1, 10, 1, 1)
        return self.rede(torch.cat([ruido, condicao], dim=1))

class DiscriminadorCondicional(nn.Module):
    def __init__(self):
        super().__init__()
        self.classe = nn.Embedding(10, 28 * 28)
        self.rede = nn.Sequential(
            nn.Conv2d(2, 64, 4, 2, 1, bias=False), nn.LeakyReLU(0.2, inplace=True),
            nn.Conv2d(64, 128, 4, 2, 1, bias=False),
            nn.BatchNorm2d(128), nn.LeakyReLU(0.2, inplace=True),
            nn.Conv2d(128, 1, 7, 1, 0, bias=False))

    def forward(self, imagens, rotulos):
        mapa_classe = self.classe(rotulos).view(-1, 1, 28, 28)
        return self.rede(torch.cat([imagens, mapa_classe], dim=1))
