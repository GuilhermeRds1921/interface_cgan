from io import BytesIO
import tempfile
from pathlib import Path
import unittest

import numpy as np
from PIL import Image
import torch

from backend.modelos import GeradorCondicional
from backend.servicos import carregar_gerador, gerar, grade_png, listar_execucoes


class ServicosTest(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        torch.set_num_threads(2)
        torch.manual_seed(42)
        cls.modelo = GeradorCondicional().eval()

    def test_semente_categoria_e_exportacao(self):
        a = gerar(self.modelo, 0, 123, 4)
        np.testing.assert_array_equal(a, gerar(self.modelo, 0, 123, 4))
        self.assertFalse(np.array_equal(a, gerar(self.modelo, 1, 123, 4)))
        self.assertFalse(np.array_equal(a, gerar(self.modelo, 0, 124, 4)))
        imagem = Image.open(BytesIO(grade_png(a)))
        self.assertEqual(imagem.format, 'PNG')
        self.assertEqual(a.shape, (4, 28, 28))

    def test_validacao_de_entradas(self):
        for classe, semente, n in [(-1, 0, 1), (10, 0, 1), (0, -1, 1), (0, 0, 0), (0, 0, 65)]:
            with self.assertRaises(ValueError):
                gerar(self.modelo, classe, semente, n)

    def test_ausencia_e_checkpoint_incompativel(self):
        with tempfile.TemporaryDirectory() as pasta:
            self.assertEqual(listar_execucoes(pasta), [])
            arquivo = Path(pasta) / 'antigo.pt'
            torch.save({'parametro': torch.ones(1)}, arquivo)
            with self.assertRaises(ValueError):
                carregar_gerador(arquivo)

    def test_checkpoint_real(self):
        execucoes = listar_execucoes()
        if not execucoes:
            self.skipTest('Checkpoints condicionais não estão presentes nesta cópia.')
        execucao = execucoes[0]
        modelo, config = carregar_gerador(execucao.checkpoint(execucao.epocas[-1]))
        self.assertEqual(config['epoca'], execucao.epocas[-1])
        self.assertTrue(np.isfinite(gerar(modelo, 9, 123, 4)).all())
        with self.assertRaises(ValueError):
            execucao.checkpoint(-1)


if __name__ == '__main__':
    unittest.main()
